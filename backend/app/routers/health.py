from fastapi import APIRouter
from app.services.ollama_client import check_ollama_health
from app.models.schemas import OllamaStatusSchema

router = APIRouter(tags=["Health & Status"])

@router.get("/health")
def get_health():
    ollama_info = check_ollama_health()
    return {
        "status": "healthy",
        "service": "LLM Hallucination & Grounding Evaluation Bench",
        "ollama_connected": ollama_info["online"],
        "version": "1.0.0"
    }

@router.get("/ollama/status", response_model=OllamaStatusSchema)
def get_ollama_status():
    return check_ollama_health()
