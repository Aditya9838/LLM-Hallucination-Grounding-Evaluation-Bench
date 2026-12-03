import uuid
import time
from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import (
    ComparativeEvaluationSchema,
    ComparativeEvaluationRequest
)
from app.services.rag_engine import (
    generate_closed_book,
    generate_rag,
    generate_citation_grounded
)
from app.services.evaluator import evaluate_generation
from app.database import (
    get_document,
    insert_evaluation,
    list_evaluations
)
from app.config import DEFAULT_MODEL

router = APIRouter(prefix="/evaluations", tags=["Hallucination & Grounding Evaluations"])

@router.get("", response_model=List[ComparativeEvaluationSchema])
def get_evaluations():
    return list_evaluations()

@router.post("/compare", response_model=ComparativeEvaluationSchema)
def run_comparative_evaluation(req: ComparativeEvaluationRequest):
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    doc = get_document(req.document_id)
    doc_name = doc["filename"] if doc else "Generic Knowledge Base"
    model_name = req.model_name or DEFAULT_MODEL

    eval_comp_id = f"eval-{uuid.uuid4().hex[:8]}"
    created_at = time.strftime("%Y-%m-%d %H:%M:%S")

    # 1. Closed-Book Generation & Audit
    cb_gen = generate_closed_book(question, model_name=model_name)
    cb_eval = evaluate_generation(
        question=question,
        answer=cb_gen["answer"],
        generation_mode="closed_book",
        retrieved_chunks=[],
        document_id=req.document_id,
        document_name=doc_name,
        model_name=model_name,
        response_time_ms=cb_gen["response_time_ms"]
    )

    # 2. RAG Generation & Audit
    rag_gen = generate_rag(question, document_id=req.document_id, model_name=model_name)
    rag_eval = evaluate_generation(
        question=question,
        answer=rag_gen["answer"],
        generation_mode="rag",
        retrieved_chunks=rag_gen["retrieved_chunks"],
        document_id=req.document_id,
        document_name=doc_name,
        model_name=model_name,
        response_time_ms=rag_gen["response_time_ms"]
    )

    # 3. Citation-Grounded Generation & Audit
    cit_gen = generate_citation_grounded(question, document_id=req.document_id, model_name=model_name)
    cit_eval = evaluate_generation(
        question=question,
        answer=cit_gen["answer"],
        generation_mode="citation_grounded",
        retrieved_chunks=cit_gen["retrieved_chunks"],
        document_id=req.document_id,
        document_name=doc_name,
        model_name=model_name,
        response_time_ms=cit_gen["response_time_ms"]
    )

    comp_eval = {
        "id": eval_comp_id,
        "question": question,
        "document_id": req.document_id,
        "document_name": doc_name,
        "created_at": created_at,
        "closed_book": cb_eval,
        "rag": rag_eval,
        "citation_grounded": cit_eval
    }

    # Persist in SQLite
    insert_evaluation(comp_eval)

    return comp_eval
