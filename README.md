# LLM Hallucination & Grounding Evaluation Bench

**CSE472 Capstone Project**  
*Empirical Evaluation of Factuality, Parametric Hallucination, and Citation Grounding in Large Language Models*

---

## 1. Project Overview

The **LLM Hallucination & Grounding Evaluation Bench** is an AI research and evaluation platform designed to systematically measure whether Large Language Models (LLMs) generate factually sound, evidence-grounded answers or hallucinate assertions unsupported or contradicted by ground-truth reference documents.

The platform executes and compares three distinct answering paradigms side-by-side:
1. **Closed-Book Generation:** Answers queries using pure parametric LLM memory without document retrieval.
2. **RAG (Retrieval-Augmented Generation):** Augments LLM prompts with semantically relevant chunks retrieved from ChromaDB.
3. **Citation-Grounded Generation:** Enforces strict bracketed evidence citations (e.g. `[Chunk 1]`), validating each citation against retrieved source chunks.

Every generated completion is decomposed into atomic claims and verified via an **automated Natural Language Inference (NLI) pipeline**, classifying each claim as:
- **Supported** (Entailment with ground-truth source passages)
- **Unsupported** (Neutral or absent from source literature)
- **Contradicted** (Factual discrepancy or numerical conflict)

---

## 2. Technology Stack

- **Frontend:** React 19 + TypeScript + Tailwind CSS (Cyber-Slate Dark Theme)
- **Data Visualization:** Recharts (Bar charts, Radar spider maps, Donut claim distributions, Latency curves)
- **Icons:** Lucide React
- **Backend:** Python 3.13 + FastAPI
- **LLM Engine:** Ollama (Local inference e.g., `llama3:latest`, `mistral`, `phi3`)
- **Dense Embeddings:** Sentence Transformers (`sentence-transformers/all-MiniLM-L6-v2`)
- **Vector Database:** ChromaDB (Cosine similarity index with metadata filtering)
- **PDF Extraction:** PyMuPDF (`fitz`) for layout-aware text extraction & clean chunking
- **Database:** SQLite (Storage for documents, evaluation runs, and atomic claims)

---

## 3. Architecture Overview

```
[ User PDF Upload ] ---> [ PyMuPDF Parser ] ---> [ Text Chunker ] ---> [ SentenceTransformers ] ---> [ ChromaDB ]
                                                                                                           |
[ User Query ] --------------------------------------------------------------------------------------------+
       |                                      |                                             |
       v                                      v                                             v
[ 1. Closed-Book ]                     [ 2. RAG Prompt ]                     [ 3. Citation Grounded ]
(Parametric Memory)                  (Top-k Chunk Context)                   (Explicit [Chunk X] Cites)
       |                                      |                                             |
       \--------------------------------------+---------------------------------------------/
                                              |
                                              v
                              [ Atomic Claim Extractor ]
                                              |
                                              v
                           [ NLI Claim-to-Evidence Verifier ]
                             /                |               \
                   [ Supported ]       [ Unsupported ]     [ Contradicted ]
                             \                |               /
                              v               v              v
               [ Metric Engine: Factual Accuracy | Hallucination Rate | Citation Precision ]
                                              |
                                              v
                 [ Side-by-Side UI Bench + Interactive Recharts + Report Exporter ]
```

---

## 4. Folder Structure

```
LLM Hallucination & Grounding Evaluation Bench/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI application entry point
│   │   ├── config.py              # Configuration & hyperparameters
│   │   ├── database.py            # SQLite database layer
│   │   ├── models/                # Pydantic schemas & DB entities
│   │   │   ├── schemas.py
│   │   │   └── db_models.py
│   │   ├── services/              # Core ML & RAG services
│   │   │   ├── pdf_processor.py   # PyMuPDF text extraction & chunking
│   │   │   ├── vector_store.py    # SentenceTransformers + ChromaDB client
│   │   │   ├── ollama_client.py   # Ollama API client & fallback handling
│   │   │   ├── rag_engine.py      # Closed-Book, RAG & Citation pipelines
│   │   │   └── evaluator.py       # Claim extraction & NLI entailment
│   │   └── routers/               # API endpoints
│   │       ├── health.py
│   │       ├── documents.py
│   │       ├── evaluations.py
│   │       └── analytics.py
│   └── data/
│       ├── uploads/               # Stored uploaded PDFs
│       └── chromadb/              # ChromaDB vector index files
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/            # Sidebar, Header, Metric Cards
│   │   │   ├── dashboard/         # Dashboard Overview & Quick Launch
│   │   │   ├── documents/         # Document Manager & Chunk Viewer Modal
│   │   │   ├── bench/             # AI Evaluation Bench & Sample Queries
│   │   │   ├── comparison/        # 3-Way Side-by-Side Comparison Grid
│   │   │   ├── claims/            # Atomic Claim Inspector & NLI Badges
│   │   │   ├── analytics/         # Recharts & JSON/CSV/Markdown Exporters
│   │   │   ├── settings/          # Ollama Setup & Vector Config Modal
│   │   │   └── common/            # Status Badges, Progress Bars, Alerts
│   │   ├── services/
│   │   │   ├── api.ts             # API client with seamless fallback
│   │   │   └── mockData.ts        # Seed benchmark datasets & evaluations
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript type definitions
│   │   ├── App.tsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── requirements.txt
└── README.md
```

---

## 5. Setup & Execution Instructions (Windows)

### Prerequisites
- **Node.js:** v18 or higher (v24 verified)
- **Python:** 3.10 to 3.13 (Python 3.13 verified)
- **Ollama:** (Optional for live local LLM inference; simulated benchmark mode available if Ollama is offline)

---

### Step 1: Run the Backend (FastAPI + ChromaDB + PyMuPDF)

Open a PowerShell terminal in the project directory:

```powershell
# Activate the existing virtual environment (or create one):
.\backend\.venv\Scripts\Activate.ps1

# Start the FastAPI server on port 8000:
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend API will start at:
👉 **`http://127.0.0.1:8000`** (Swagger docs available at **`http://127.0.0.1:8000/docs`**)

---

### Step 2: Run the Frontend (React + TypeScript + Tailwind)

In a second PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend will start at:
👉 **`http://localhost:5173`**

You will immediately see the complete dark-themed research dashboard with pre-loaded benchmark queries, interactive charts, PDF chunk visualizer, and 3-way comparative evaluations!

---

### Step 2: (Optional) Install & Start Ollama for Live Local LLM

1. Download Ollama for Windows from [ollama.com/download](https://ollama.com/download).
2. Start the Ollama background daemon in PowerShell:
   ```powershell
   ollama serve
   ```
3. Pull your preferred model (e.g., Llama 3):
   ```powershell
   ollama pull llama3
   ```

*Note: If Ollama is offline or not installed, the platform automatically presents a clear setup guide and enables interactive benchmark demonstration mode so you can evaluate all features.*

---

## 6. Evaluation Metrics Explained

- **Factual Accuracy (%):**  
  $$\text{Factual Accuracy} = \frac{\text{Supported Claims}}{\text{Total Claims}} \times 100$$
- **Hallucination Rate (%):**  
  $$\text{Hallucination Rate} = \frac{\text{Unsupported Claims} + \text{Contradicted Claims}}{\text{Total Claims}} \times 100$$
- **Citation Coverage (%):**  
  $$\text{Citation Coverage} = \frac{\text{Claims with Inline Citations}}{\text{Total Claims}} \times 100$$
- **Citation Precision (%):**  
  $$\text{Citation Precision} = \frac{\text{Cited Chunks Entailing Claim}}{\text{Total Cited Chunks}} \times 100$$
- **Factual Consistency Score:** Normalized score between `0.0` (entirely hallucinated) and `1.0` (fully grounded in source documents).
