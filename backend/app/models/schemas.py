from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any

GenerationMode = Literal['closed_book', 'rag', 'citation_grounded']
ClaimStatus = Literal['supported', 'unsupported', 'contradicted']

class DocumentChunkSchema(BaseModel):
    id: str
    document_id: str
    chunk_index: int
    text: str
    page_number: int
    token_count: int
    metadata: Optional[Dict[str, Any]] = None

class DocumentResponse(BaseModel):
    id: str
    filename: str
    file_size: int
    uploaded_at: str
    page_count: int
    chunk_count: int
    status: Literal['processing', 'indexed', 'error']
    summary: Optional[str] = None
    chunks: Optional[List[DocumentChunkSchema]] = None

class ClaimVerificationSchema(BaseModel):
    id: str
    claim_text: str
    status: ClaimStatus
    confidence: float
    evidence_chunk_ids: List[str] = []
    evidence_snippets: List[str] = []
    explanation: str
    cited_chunk_indices: Optional[List[int]] = None
    citation_valid: Optional[bool] = None

class EvaluationResultSchema(BaseModel):
    id: str
    question: str
    document_id: Optional[str] = None
    document_name: Optional[str] = None
    generation_mode: GenerationMode
    model_name: str
    answer: str
    retrieved_chunks: List[DocumentChunkSchema] = []
    claims: List[ClaimVerificationSchema] = []
    created_at: str
    response_time_ms: int

    # Hallucination & Grounding metrics
    factual_accuracy: float
    hallucination_rate: float
    citation_coverage: float
    citation_precision: float
    factual_consistency_score: float
    total_claims: int
    supported_claims_count: int
    unsupported_claims_count: int
    contradicted_claims_count: int

class ComparativeEvaluationSchema(BaseModel):
    id: str
    question: str
    document_id: Optional[str] = None
    document_name: Optional[str] = None
    created_at: str
    closed_book: EvaluationResultSchema
    rag: EvaluationResultSchema
    citation_grounded: EvaluationResultSchema

class ModeStatItem(BaseModel):
    mode: GenerationMode
    label: str
    avg_accuracy: float
    avg_hallucination: float
    avg_citation_coverage: float
    avg_latency_ms: int

class BenchmarkStatsSchema(BaseModel):
    total_documents: int
    total_questions_evaluated: int
    average_factual_accuracy: float
    average_hallucination_rate: float
    average_citation_coverage: float
    mode_comparison: List[ModeStatItem]

class ComparativeEvaluationRequest(BaseModel):
    question: str
    document_id: str
    model_name: Optional[str] = "llama3:latest"

class OllamaStatusSchema(BaseModel):
    online: bool
    base_url: str
    available_models: List[str] = []
    selected_model: str
    error_message: Optional[str] = None
