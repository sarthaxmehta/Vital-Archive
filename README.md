# Vital Archive: AI-Powered Medical Data Extraction & Analytics Platform

Vital Archive is a full-stack health informatics platform designed to digitize, parse, and analyze unstructured medical laboratory reports. By utilizing Large Language Models (LLMs) and Natural Language Processing (NLP), the application extracts vital health biomarkers from static PDFs, normalizes the data against a standard clinical dictionary, and presents longitudinal analytics through an interactive dashboard.

## 📑 Table of Contents
- [System Architecture](#-system-architecture)
- [Core Features](#-core-features)
- [Machine Learning Pipeline](#-machine-learning-pipeline)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Setup & Installation](#-setup--installation)
- [Usage Workflow](#-usage-workflow)
- [Future Enhancements](#-future-enhancements)

---

## 🏗️ System Architecture

The application is structured as a decoupled client-server architecture:

* **Backend API (Python/FastAPI):** Handles authentication, file ingestion, orchestration of the machine learning pipeline, data normalization, and statistical aggregations. 
* **Database (SQLite/SQLAlchemy):** Relational database storing user profiles, raw extraction logs, normalized biomarker values, and AI-generated narrative summaries.
* **Frontend Client (React/Next.js):** A modern single-page application (SPA) utilizing Server Components, Tailwind CSS for responsive styling, and Recharts for interactive time-series visualizations.

---

## 🌟 Core Features

### 1. Comprehensive Data Visualization
* **Organ System Metrics:** Aggregates individual biomarker scores into unified system health indices (e.g., Renal, Hepatic, Cardiovascular).
* **Longitudinal Trend Analysis:** Time-series line graphs tracking historical biomarker data against optimal clinical reference ranges.
* **Dynamic Filtering:** Search and categorize biomarkers by system to isolate specific health metrics efficiently.

### 2. Clinical Intelligence
* **Contextual Narrative Generation:** Generates automated, plain-language summaries of recent lab results to improve patient comprehension.
* **Report Comparison:** An analytical module that calculates numerical deltas between any two historical reports and provides an AI-driven explanation of physiological changes.
* **Context-Aware Assistant:** An integrated chat interface that allows users to query their specific medical history using natural language.

### 3. Automated Ingestion Pipeline
* **Unstructured Data Parsing:** Accurately extracts `ReportDate`, test nomenclature, numerical results, and units of measurement from complex PDF layouts.
* **Semantic Normalization:** Standardizes disparate laboratory naming conventions into a singular canonical taxonomy for accurate historical tracking.

---

## 🧠 Machine Learning Pipeline

The core value of Vital Archive lies in its dual-model data extraction pipeline:

1. **Optical Character Recognition & Extraction (`pdfplumber`):** Extracts raw text matrices from uploaded PDF documents.
2. **Schema Structuring (Google Gemini 2.5 Flash Lite):** The raw text is passed to an LLM with strict prompting to return a structured JSON schema isolating the patient's test names, results, and units.
3. **Semantic Normalization (`sentence-transformers`):** 
   * Due to variations in lab reporting (e.g., "Hgb", "H.G.B.", "Hemoglobin, Total"), exact string matching fails.
   * A local transformer model (`vitalarchive_model2`) encodes the extracted test names into high-dimensional vector embeddings.
   * Cosine similarity is computed against a canonical dictionary of medical terms (`health_params.json`). High-confidence matches are automatically renamed to ensure longitudinal data consistency.
4. **Insight Generation:** The normalized data is routed back through the LLM to generate narrative summaries and isolate critical risk factors before database committal.

---

## 📂 Project Structure

```text
vital-archive/
├── backend/
│   ├── api/
│   │   ├── auth.py         # Google OAuth & session handling
│   │   ├── dashboard.py    # Analytics aggregations & AI chat endpoints
│   │   └── parser.py       # ML Pipeline (PDF -> Gemini -> Normalization)
│   ├── database.py         # SQLAlchemy engine and session management
│   ├── models.py           # SQLite relational schemas (User, Report)
│   ├── main.py             # FastAPI application entry point
│   └── health_params.json  # Canonical biomarker dictionary & reference ranges
│
├── frontend/
│   ├── app/
│   │   ├── globals.css     # Global Tailwind CSS directives
│   │   ├── layout.tsx      # Next.js root layout
│   │   ├── page.tsx        # Landing page & OAuth entry
│   │   └── dashboard/
│   │       └── page.tsx    # Primary analytics dashboard and visualizations
│   ├── tailwind.config.ts  # Theme configuration
│   └── package.json        # Node.js dependencies
│
└── README.md               # Project documentation
```

---

## 🔌 API Reference

### Authentication
* `POST /api/auth/google`: Validates Google OAuth tokens and initializes a user session.

### Report Processing
* `POST /api/reports/upload`: Accepts a `multipart/form-data` PDF, triggers the ML pipeline, and returns the normalized JSON structure.

### Analytics & Dashboard
* `GET /api/dashboard/{user_id}/summary`: Returns aggregated health scores, critical risk factors, and AI-generated narratives.
* `GET /api/dashboard/{user_id}/trends`: Returns time-series data for all historical normalized biomarkers.
* `GET /api/dashboard/{user_id}/reports`: Returns a list of historical reports with metadata.
* `GET /api/dashboard/{user_id}/compare?r1_id={id}&r2_id={id}`: Generates a comparative analysis between two specific reports.
* `POST /api/dashboard/{user_id}/chat`: Context-aware chatbot endpoint for medical data queries.

---

## 🚀 Setup & Installation

### Prerequisites
* **Node.js** (v18.x or higher)
* **Python** (v3.9 or higher)
* **Google Gemini API Key** (for data structuring)
* **Google OAuth 2.0 Client ID** (for authentication)

### 1. Backend Configuration
Navigate to the root project folder:

```bash
# Install Python dependencies
pip install -r backend/requirements.txt

# Configure environment variables
echo "GEMINI_API_KEY=your_gemini_api_key_here" > backend/.env

# Initialize the FastAPI server (Runs on http://localhost:8000)
uvicorn backend.main:app --reload --port 8000
```
*Note: The SQLite database (`vital_archive.db`) will automatically initialize upon the first startup.*

### 2. Frontend Configuration
Open a secondary terminal process and navigate to the frontend directory:

```bash
cd frontend

# Install Node.js dependencies
npm install

# Initialize the Next.js development server (Runs on http://localhost:3000)
npm run dev
```

---

## 🔄 Usage Workflow

1. **Authentication:** Access `http://localhost:3000` and authenticate via Google OAuth.
2. **Data Ingestion:** Upload a standard laboratory PDF report via the dashboard interface.
3. **Processing:** Wait approximately 5-10 seconds for the ML pipeline to extract, structure, normalize, and summarize the data.
4. **Analysis:** Review the updated health metrics, inspect longitudinal trends, and interact with the AI assistant for contextual insights.

---

## 🗺️ Future Enhancements

* **FHIR Compliance:** Implement Fast Healthcare Interoperability Resources (FHIR) standards for data export.
* **Optical Mark Recognition (OMR):** Support for scanned, non-text-selectable PDF documents via Tesseract OCR.
* **Multi-User RBAC:** Role-Based Access Control to support physician-level views across multiple patient profiles.
* **Alerting System:** Automated email/SMS notifications when uploaded biomarkers fall into critical threshold ranges.

---
*Disclaimer: Vital Archive is an informational platform and does not provide formal medical diagnoses. Always consult a licensed healthcare professional.*
