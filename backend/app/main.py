from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import health, documents, evaluations, analytics

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize SQLite tables and seed data
    init_db()
    yield
    # Shutdown logic if needed

app = FastAPI(
    title="LLM Hallucination & Grounding Evaluation Bench API",
    description="Automated factuality, NLI claim verification, and grounding benchmark for LLMs (CSE472).",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers with /api prefix
app.include_router(health.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(evaluations.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")

@app.get("/")
def root():
    return {
        "bench": "LLM Hallucination & Grounding Evaluation Bench API",
        "docs_url": "/docs",
        "status": "operational"
    }
