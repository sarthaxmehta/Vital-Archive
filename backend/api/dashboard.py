from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Report
import json
import os
from datetime import datetime

router = APIRouter()

# Load health parameters from JSON
health_params_path = os.path.join(os.path.dirname(__file__), "..", "health_params.json")
try:
    with open(health_params_path, "r") as f:
        HEALTH_PARAMS = json.load(f)
except FileNotFoundError:
    HEALTH_PARAMS = {}

@router.get("/health_params")
def get_health_params():
    return HEALTH_PARAMS

@router.get("/{user_id}/summary")
def get_dashboard_summary(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    reports = db.query(Report).filter(Report.user_id == user_id).order_by(Report.report_date.desc()).all()
    
    if not reports:
        return {
            "health_score": None,
            "category": "No Data",
            "total_reports": 0,
            "latest_report_date": None,
            "risk_factors": [],
            "organ_scores": [],
            "insights": ["Upload more reports to get personalized health insights and trends!"]
        }
        
    latest_report = reports[0]
    data = json.loads(latest_report.normalized_data)
    
    total_params = 0
    normal_params = 0
    risk_factors = []
    organ_totals = {organ: {"total": 0, "normal": 0} for organ in HEALTH_PARAMS.keys()}
    
    for organ, params in HEALTH_PARAMS.items():
        for param, details in params.items():
            if param in data:
                try:
                    val = float(data[param])
                    total_params += 1
                    organ_totals[organ]["total"] += 1
                    lower, upper = details["range"]
                    
                    if lower <= val <= upper:
                        normal_params += 1
                        organ_totals[organ]["normal"] += 1
                    else:
                        status = "High" if val > upper else "Low"
                        # Calculate a simple "risk score" to sort them (deviation from normal)
                        if val > upper:
                            risk_score = abs((val - upper) / (upper if upper != 0 else 1))
                        else:
                            risk_score = abs((val - lower) / (lower if lower != 0 else 1))
                            
                        risk_factors.append({
                            "param": param,
                            "value": val,
                            "unit": details.get("unit", ""),
                            "organ": organ,
                            "status": status,
                            "normal_range": f"{lower}-{upper}",
                            "risk_score": risk_score
                        })
                except (ValueError, TypeError):
                    continue
                    
    # Sort risk factors by severity and pick top 3
    risk_factors = sorted(risk_factors, key=lambda x: x["risk_score"], reverse=True)[:3]
                    
    score = int((normal_params / total_params) * 100) if total_params > 0 else 0
    if score >= 90: category = "Excellent"
    elif score >= 75: category = "Good"
    elif score >= 60: category = "Fair"
    else: category = "Needs Attention"

    # Calculate previous score
    previous_score = None
    score_change = 0
    if len(reports) >= 2:
        prev_data = json.loads(reports[1].normalized_data)
        prev_total = 0
        prev_normal = 0
        for organ, params in HEALTH_PARAMS.items():
            for param, details in params.items():
                if param in prev_data:
                    try:
                        val = float(prev_data[param])
                        prev_total += 1
                        lower, upper = details["range"]
                        if lower <= val <= upper:
                            prev_normal += 1
                    except:
                        pass
        if prev_total > 0:
            previous_score = int((prev_normal / prev_total) * 100)
            score_change = score - previous_score

    # Radar Chart Data
    organ_scores = []
    for organ, counts in organ_totals.items():
        if counts["total"] > 0:
            organ_scores.append({
                "organ": organ,
                "score": int((counts["normal"] / counts["total"]) * 100),
                "status": "Optimal" if (counts["normal"] / counts["total"]) >= 0.8 else "Monitor" if (counts["normal"] / counts["total"]) >= 0.5 else "Warning"
            })

    # AI Summaries from DB
    ai_summary = {}
    if latest_report.ai_summary:
        try:
            ai_summary = json.loads(latest_report.ai_summary)
        except:
            pass

    todays_summary = ai_summary.get("todays_summary", "Your health report has been processed successfully. Please review the detailed parameters below.")
    good_news = ai_summary.get("good_news", [])
    organ_summaries = ai_summary.get("organ_summaries", {})
        
    return {
        "health_score": score,
        "previous_score": previous_score,
        "score_change": score_change,
        "category": category,
        "total_reports": len(reports),
        "latest_report_date": latest_report.report_date.isoformat() if latest_report.report_date else None,
        "risk_factors": risk_factors,
        "organ_scores": organ_scores,
        "todays_summary": todays_summary,
        "good_news": good_news,
        "organ_summaries": organ_summaries
    }

@router.get("/{user_id}/trends")
def get_trends(user_id: int, db: Session = Depends(get_db)):
    reports = db.query(Report).filter(Report.user_id == user_id).order_by(Report.report_date.asc()).all()
    
    trends = []
    for report in reports:
        data = json.loads(report.normalized_data)
        item = {"date": report.report_date.isoformat()[:10] if report.report_date else None}
        for k, v in data.items():
            if k != "ReportDate":
                try:
                    item[k] = float(v)
                except ValueError:
                    item[k] = v
        trends.append(item)
        
    return trends

@router.get("/{user_id}/reports")
def get_reports(user_id: int, db: Session = Depends(get_db)):
    reports = db.query(Report).filter(Report.user_id == user_id).order_by(Report.report_date.desc()).all()
    return [
        {
            "id": r.id,
            "report_date": r.report_date.isoformat()[:10] if r.report_date else None,
            "data_summary": len(json.loads(r.normalized_data)) - 1 # exclude ReportDate key
        }
        for r in reports
    ]

@router.get("/{user_id}/reports/{report_id}")
def get_single_report(user_id: int, report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id, Report.user_id == user_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return {
        "id": report.id,
        "report_date": report.report_date.isoformat()[:10] if report.report_date else None,
        "raw_json": json.loads(report.raw_json),
        "normalized_data": json.loads(report.normalized_data)
    }

import google.generativeai as genai
from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

@router.post("/{user_id}/chat")
def chat_with_ai(user_id: int, req: ChatRequest, db: Session = Depends(get_db)):
    reports = db.query(Report).filter(Report.user_id == user_id).order_by(Report.report_date.desc()).all()
    if not reports:
        return {"reply": "I don't have any health reports for you yet. Please upload one!"}
    
    latest_data = json.loads(reports[0].normalized_data)
    prompt = f"""
    You are a helpful, empathetic, and premium AI health assistant.
    The user is asking: "{req.message}"
    Here is their latest normalized medical data: {json.dumps(latest_data)}
    Answer their question clearly and reassuringly. DO NOT give formal medical advice, remind them to consult a doctor if it's serious. Keep it concise (1-2 paragraphs).
    """
    
    gemini_api_key = os.getenv("GEMINI_API_KEY", "")
    if not gemini_api_key:
        return {"reply": "AI is currently unavailable. Please check the API key."}
    
    genai.configure(api_key=gemini_api_key)
    model = genai.GenerativeModel("gemini-2.5-flash-lite")
    try:
        response = model.generate_content(prompt)
        return {"reply": response.text.strip()}
    except Exception as e:
        return {"reply": "I'm sorry, I'm having trouble processing that right now."}

@router.get("/{user_id}/compare")
def compare_reports(user_id: int, r1_id: int, r2_id: int, db: Session = Depends(get_db)):
    rep1 = db.query(Report).filter(Report.id == r1_id, Report.user_id == user_id).first()
    rep2 = db.query(Report).filter(Report.id == r2_id, Report.user_id == user_id).first()
    if not rep1 or not rep2:
        raise HTTPException(status_code=404, detail="Report not found")
        
    data1 = json.loads(rep1.normalized_data)
    data2 = json.loads(rep2.normalized_data)
    
    # Generate Comparison AI Summary
    prompt = f"""
    You are an expert AI doctor. Compare these two medical reports.
    Report 1 (Older): {json.dumps(data1)}
    Report 2 (Newer): {json.dumps(data2)}
    Write a 3-sentence summary of what improved and what got worse. Be encouraging.
    """
    gemini_api_key = os.getenv("GEMINI_API_KEY", "")
    ai_summary = "Comparison summary unavailable."
    if gemini_api_key:
        try:
            genai.configure(api_key=gemini_api_key)
            model = genai.GenerativeModel("gemini-2.5-flash-lite")
            response = model.generate_content(prompt)
            ai_summary = response.text.strip()
        except:
            pass
            
    return {
        "report1_date": rep1.report_date.isoformat()[:10],
        "report2_date": rep2.report_date.isoformat()[:10],
        "data1": data1,
        "data2": data2,
        "ai_summary": ai_summary
    }

@router.get("/{user_id}/timeline")
def get_timeline(user_id: int, db: Session = Depends(get_db)):
    reports = db.query(Report).filter(Report.user_id == user_id).order_by(Report.report_date.asc()).all()
    milestones = []
    
    if not reports:
        return milestones
        
    milestones.append({
        "date": reports[0].report_date.isoformat()[:10],
        "title": "Journey Began",
        "description": "You uploaded your very first health report."
    })
    
    if len(reports) > 1:
        milestones.append({
            "date": reports[-1].report_date.isoformat()[:10],
            "title": "Latest Checkup",
            "description": f"You are actively monitoring your health. Latest report had {len(json.loads(reports[-1].normalized_data))-1} parameters."
        })
        
    return milestones

