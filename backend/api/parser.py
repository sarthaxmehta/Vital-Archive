from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
import json
import os
import tempfile
import pandas as pd

from ..database import get_db
from ..models import User, Report

import pdfplumber
import google.generativeai as genai
import torch
from sentence_transformers import SentenceTransformer, util

router = APIRouter()

# --- Load models globally ---
# Ensure these models are loaded once at startup to save time.
# In a real production app, we would use FastAPI lifespan events.
print("Loading models in backend...")
try:
    gemini_api_key = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_KEY")
    if gemini_api_key != "YOUR_GEMINI_KEY":
        genai.configure(api_key=gemini_api_key)
        gemini_model = genai.GenerativeModel("gemini-2.5-flash-lite")
    else:
        gemini_model = None
        print("Warning: GEMINI_API_KEY not set.")

    model_path = os.path.join(os.getcwd(), "vitalarchive_model2")
    if os.path.exists(model_path):
        normalization_model = SentenceTransformer(model_path)
    else:
        normalization_model = None
        print(f"Warning: Normalization model not found at {model_path}")
except Exception as e:
    print(f"Error initializing models: {e}")
    gemini_model = None
    normalization_model = None

health_params_path = os.path.join(os.path.dirname(__file__), "..", "health_params.json")
CANONICAL_TEST_NAMES = []
try:
    with open(health_params_path, "r") as f:
        HEALTH_PARAMS = json.load(f)
        for organ, params in HEALTH_PARAMS.items():
            for param in params.keys():
                CANONICAL_TEST_NAMES.append(param)
except Exception as e:
    print("Warning: Could not load health_params.json", e)

CONFIDENCE_THRESHOLD = 0.85

def parse_pdf_text(pdf_path):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text

def extract_json_with_gemini(text):
    if not gemini_model:
        raise Exception("Gemini model not initialized.")
    prompt = f"""
    You are a medical data extraction assistant.
    Extract the following medical test results from the text below.
    CRITICAL: You MUST extract the actual date the report was generated or the test was taken (usually labeled as Collection Date, Report Date, or Date).
    Format the output exactly as JSON:
    {{
        "ReportDate": "YYYY-MM-DD",
        "Tests": [
            {{"TestName": "...", "Result": "...", "Unit": "...", "NormalRange": "..."}}
        ]
    }}
    If no date is found anywhere in the text, use "". Return ONLY valid JSON.
    Text:
    {text}
    """
    response = gemini_model.generate_content(prompt)
    raw = response.text.strip()
    if raw.startswith("```"):
        raw = raw.split("```", 1)[1].strip()
        if raw.startswith("json"):
            raw = raw[4:].strip()
        raw = raw.replace("```", "").strip()
    return json.loads(raw)

def normalize_results(parsed_json):
    if not normalization_model:
        raise Exception("Normalization model not initialized.")
    
    report_date = parsed_json.get("ReportDate", "")
    tests = parsed_json.get("Tests", [])
    
    canonical_names_norm = [name.lower().strip() for name in CANONICAL_TEST_NAMES]
    canonical_map = {norm_name: original_name for norm_name, original_name in zip(canonical_names_norm, CANONICAL_TEST_NAMES)}
    canonical_embeddings = normalization_model.encode(canonical_names_norm, convert_to_tensor=True)

    normalized_data = {"ReportDate": report_date}
    for t in tests:
        raw_name = t.get("TestName", "").strip()
        result = t.get("Result", "")
        if not raw_name: continue

        raw_name_norm = raw_name.lower().strip()
        query_embedding = normalization_model.encode(raw_name_norm, convert_to_tensor=True)
        similarities = util.cos_sim(query_embedding, canonical_embeddings)[0]
        
        best_match_index = torch.argmax(similarities)
        best_match_score = similarities[best_match_index].item()
        best_match_norm_name = canonical_names_norm[best_match_index]

        if best_match_score >= CONFIDENCE_THRESHOLD:
            final_name = canonical_map[best_match_norm_name]
        else:
            final_name = raw_name
            
        if final_name not in normalized_data:
            normalized_data[final_name] = result

    return normalized_data

@router.post("/upload")
async def upload_report(
    user_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name

        # Parse Text
        text = parse_pdf_text(tmp_path)
        os.unlink(tmp_path)

        # Extract JSON
        parsed_json = extract_json_with_gemini(text)

        # Normalize Data
        normalized_data = normalize_results(parsed_json)
        
        # Generate AI Summaries
        ai_summary_json = {}
        if gemini_model:
            try:
                summary_prompt = f"""
                You are an expert AI doctor. I am giving you a patient's normalized blood test / lab report JSON.
                Create a JSON response with exactly three keys:
                1. "todays_summary": A 2-sentence encouraging, clear summary of their overall health today.
                2. "good_news": A list of 2-3 strings highlighting parameters that are excellent or improving.
                3. "organ_summaries": An object where keys are organ systems (e.g., "Blood", "Kidney", "Liver", "Heart") and values are a 1-sentence summary of that system's health based on the data.
                
                Data: {json.dumps(normalized_data)}
                
                Respond ONLY with valid JSON.
                """
                summary_response = gemini_model.generate_content(summary_prompt)
                raw_summary = summary_response.text.strip()
                if raw_summary.startswith("```"):
                    raw_summary = raw_summary.split("```", 1)[1].strip()
                    if raw_summary.startswith("json"):
                        raw_summary = raw_summary[4:].strip()
                    raw_summary = raw_summary.replace("```", "").strip()
                ai_summary_json = json.loads(raw_summary)
            except Exception as e:
                print("Failed to generate AI narrative summaries:", e)
        
        # Save to DB
        report_date_str = normalized_data.get("ReportDate", "")
        try:
            report_date = datetime.strptime(report_date_str, "%Y-%m-%d")
        except ValueError:
            report_date = datetime.utcnow()

        new_report = Report(
            user_id=user.id,
            report_date=report_date,
            raw_json=json.dumps(parsed_json),
            normalized_data=json.dumps(normalized_data),
            ai_summary=json.dumps(ai_summary_json)
        )
        db.add(new_report)
        db.commit()
        db.refresh(new_report)

        return {"status": "success", "report_id": new_report.id, "data": normalized_data}

    except Exception as e:
        import traceback
        traceback.print_exc()
        if "429" in str(e) or "ResourceExhausted" in str(type(e)):
            raise HTTPException(status_code=429, detail="API Quota Exceeded. Please wait 1 minute and try again.")
        raise HTTPException(status_code=500, detail=str(e))
