export type GenerationMode = 'closed_book' | 'rag' | 'citation_grounded';

export type ClaimStatus = 'supported' | 'unsupported' | 'contradicted';

export interface DocumentChunk {
  id: string;
  document_id: string;
  chunk_index: number;
  text: string;
  page_number: number;
  token_count: number;
  metadata?: Record<string, unknown>;
}

export interface UploadedDocument {
  id: string;
  filename: string;
  file_size: number;
  uploaded_at: string;
  page_count: number;
  chunk_count: number;
  status: 'processing' | 'indexed' | 'error';
  summary?: string;
  chunks?: DocumentChunk[];
}

export interface ClaimVerification {
  id: string;
  claim_text: string;
  status: ClaimStatus;
  confidence: number;
  evidence_chunk_ids: string[];
  evidence_snippets: string[];
  explanation: string;
  cited_chunk_indices?: number[];
  citation_valid?: boolean;
}

export interface EvaluationResult {
  id: string;
  question: string;
  document_id?: string;
  document_name?: string;
  generation_mode: GenerationMode;
  model_name: string;
  answer: string;
  retrieved_chunks: DocumentChunk[];
  claims: ClaimVerification[];
  created_at: string;
  response_time_ms: number;

  // Grounding & Hallucination Metrics
  factual_accuracy: number;        // Supported / Total Claims (0 - 100%)
  hallucination_rate: number;      // (Unsupported + Contradicted) / Total Claims (0 - 100%)
  citation_coverage: number;       // Claims with at least one citation / Total Claims (0 - 100%)
  citation_precision: number;      // Valid Citations / Total Citations (0 - 100%)
  factual_consistency_score: number; // 0.0 - 1.0
  total_claims: number;
  supported_claims_count: number;
  unsupported_claims_count: number;
  contradicted_claims_count: number;
}

export interface ComparativeEvaluation {
  id: string;
  question: string;
  document_id?: string;
  document_name?: string;
  created_at: string;
  closed_book: EvaluationResult;
  rag: EvaluationResult;
  citation_grounded: EvaluationResult;
}

export interface BenchmarkStats {
  total_documents: number;
  total_questions_evaluated: number;
  average_factual_accuracy: number;
  average_hallucination_rate: number;
  average_citation_coverage: number;
  mode_comparison: {
    mode: GenerationMode;
    label: string;
    avg_accuracy: number;
    avg_hallucination: number;
    avg_citation_coverage: number;
    avg_latency_ms: number;
  }[];
}

export interface OllamaStatus {
  online: boolean;
  base_url: string;
  available_models: string[];
  selected_model: string;
  error_message?: string;
}

export interface BenchmarkQuestionSample {
  id: string;
  domain: 'Science & Medicine' | 'Legal & Compliance' | 'Finance & Business' | 'History & Tech';
  question: string;
  description: string;
  suggested_document_name?: string;
}
