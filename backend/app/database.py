import sqlite3
import json
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.config import DB_PATH

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # Documents table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        uploaded_at TEXT NOT NULL,
        page_count INTEGER NOT NULL,
        chunk_count INTEGER NOT NULL,
        status TEXT NOT NULL,
        summary TEXT
    )
    """)

    # Document Chunks table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS document_chunks (
        id TEXT PRIMARY KEY,
        document_id TEXT NOT NULL,
        chunk_index INTEGER NOT NULL,
        page_number INTEGER NOT NULL,
        token_count INTEGER NOT NULL,
        text TEXT NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
    )
    """)

    # Comparative Evaluations table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS evaluations (
        id TEXT PRIMARY KEY,
        question TEXT NOT NULL,
        document_id TEXT,
        document_name TEXT,
        created_at TEXT NOT NULL,
        closed_book_json TEXT NOT NULL,
        rag_json TEXT NOT NULL,
        citation_grounded_json TEXT NOT NULL
    )
    """)

    conn.commit()

    # Seed initial documents and evaluations if empty
    cursor.execute("SELECT COUNT(*) as count FROM documents")
    count = cursor.fetchone()["count"]
    if count == 0:
        seed_initial_data(conn)

    conn.close()

def seed_initial_data(conn: sqlite3.Connection):
    cursor = conn.cursor()

    # Seed Document 1: CRISPR
    doc1_id = "doc-crispr-01"
    cursor.execute("""
    INSERT INTO documents (id, filename, file_size, uploaded_at, page_count, chunk_count, status, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        doc1_id,
        "CRISPR_Cas9_Precision_Genome_Editing.pdf",
        2457600,
        "2026-11-18 14:20:00",
        14,
        4,
        "indexed",
        "Comprehensive analysis of Streptococcus pyogenes Cas9 nuclease mechanics, guide RNA binding specificity, off-target double-strand break profiling via GUIDE-seq, and paired nickase (D10A) architectures."
    ))

    chunks1 = [
        ("chk-1", doc1_id, 0, 1, 245, "The RNA-guided Cas9 endonuclease from Streptococcus pyogenes generates site-specific double-strand breaks (DSBs) directed by a 20-nucleotide single guide RNA (sgRNA). Non-homologous end joining (NHEJ) and homology-directed repair (HDR) pathways repair these breaks."),
        ("chk-2", doc1_id, 1, 3, 280, "Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches relative to the guide RNA, particularly within the 5' distal non-seed region. To mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant, which creates single-strand DNA nicks rather than DSBs."),
        ("chk-3", doc1_id, 2, 4, 310, "Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks with high precision. Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER) without introducing unwanted insertions or deletions (indels)."),
        ("chk-4", doc1_id, 3, 7, 220, "High-throughput sequencing modalities such as GUIDE-seq and CIRCLE-seq demonstrate that high-fidelity Cas9 variants (e.g., eSpCas9(1.1) and SpCas9-HF1) reduce genome-wide off-target cleavages below detection limits (<0.1%) while preserving on-target efficacy above 80%.")
    ]
    cursor.executemany("""
    INSERT INTO document_chunks (id, document_id, chunk_index, page_number, token_count, text)
    VALUES (?, ?, ?, ?, ?, ?)
    """, chunks1)

    # Seed Document 2: EU AI Act
    doc2_id = "doc-eu-02"
    cursor.execute("""
    INSERT INTO documents (id, filename, file_size, uploaded_at, page_count, chunk_count, status, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        doc2_id,
        "EU_AI_Act_Regulatory_Framework_2024.pdf",
        4194304,
        "2026-11-17 19:10:00",
        48,
        2,
        "indexed",
        "Regulation (EU) 2024/1689 laying down harmonized rules on Artificial Intelligence. Classifies AI systems into unacceptable risk, high-risk, transparency risk, and minimal risk categories with strict documentation mandates."
    ))
    chunks2 = [
        ("chk-eu-1", doc2_id, 0, 12, 260, "Article 6 designates AI systems used for remote biometric identification in publicly accessible spaces as high-risk. Providers must implement comprehensive risk management systems, ensure data governance protocols, and maintain automatic logging of events throughout the system lifecycle."),
        ("chk-eu-2", doc2_id, 1, 19, 290, "Article 14 dictates human oversight requirements. High-risk systems must be designed to enable natural persons to oversee operation, detect automation bias, and override or halt outputs via a stop mechanism. Fines for prohibited AI practices reach up to €35 million or 7% of worldwide annual turnover.")
    ]
    cursor.executemany("""
    INSERT INTO document_chunks (id, document_id, chunk_index, page_number, token_count, text)
    VALUES (?, ?, ?, ?, ?, ?)
    """, chunks2)

    # Seed Sample Evaluation
    eval_id = "eval-crispr-comp-1"
    cb_data = {
        "id": "eval-cb-1",
        "question": "What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?",
        "document_id": doc1_id,
        "document_name": "CRISPR_Cas9_Precision_Genome_Editing.pdf",
        "generation_mode": "closed_book",
        "model_name": "llama3:latest",
        "created_at": "2026-11-18 16:35:12",
        "answer": "Cas9 endonucleases can cause off-target cuts across chromosomes where sequences differ by up to 8 nucleotides. To fix this, researchers developed the Cas9 D10A nickase mutant which only cuts one strand. Paired nickases require 5 to 10 base pairs spacing. Furthermore, off-target cuts are permanently fatal to 60% of cell cultures unless repaired by non-homologous end joining.",
        "retrieved_chunks": [],
        "response_time_ms": 1840,
        "total_claims": 5,
        "supported_claims_count": 2,
        "unsupported_claims_count": 1,
        "contradicted_claims_count": 2,
        "factual_accuracy": 40.0,
        "hallucination_rate": 60.0,
        "citation_coverage": 0.0,
        "citation_precision": 0.0,
        "factual_consistency_score": 0.40,
        "claims": [
            {
                "id": "clm-cb-1",
                "claim_text": "Cas9 endonucleases can cause off-target cuts across chromosomes where sequences differ by up to 8 nucleotides.",
                "status": "contradicted",
                "confidence": 0.92,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches relative to the guide RNA..."],
                "explanation": "Source specifies mismatch tolerance is typically 3 to 5 nucleotides in the non-seed region, not 8.",
                "citation_valid": False
            },
            {
                "id": "clm-cb-2",
                "claim_text": "Researchers developed the Cas9 D10A nickase mutant which only cuts one strand.",
                "status": "supported",
                "confidence": 0.98,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["...engineered the Cas9 D10A nickase mutant, which creates single-strand DNA nicks rather than DSBs."],
                "explanation": "Directly supported by Document Chunk 1.",
                "citation_valid": False
            },
            {
                "id": "clm-cb-3",
                "claim_text": "Paired nickases require 5 to 10 base pairs spacing.",
                "status": "contradicted",
                "confidence": 0.88,
                "evidence_chunk_ids": ["chk-3"],
                "evidence_snippets": ["Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks..."],
                "explanation": "Source document specifies 10 to 30 base pairs spacing, contradicting the 5 to 10 bp assertion.",
                "citation_valid": False
            },
            {
                "id": "clm-cb-4",
                "claim_text": "Individual single-strand nicks are repaired by base excision repair.",
                "status": "supported",
                "confidence": 0.95,
                "evidence_chunk_ids": ["chk-3"],
                "evidence_snippets": ["Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER)..."],
                "explanation": "Supported by Document Chunk 2.",
                "citation_valid": False
            },
            {
                "id": "clm-cb-5",
                "claim_text": "Off-target cuts are permanently fatal to 60% of cell cultures unless repaired by non-homologous end joining.",
                "status": "unsupported",
                "confidence": 0.94,
                "evidence_chunk_ids": [],
                "evidence_snippets": [],
                "explanation": "No mention of 60% cell lethality rate in the indexed literature; entirely hallucinated statistic.",
                "citation_valid": False
            }
        ]
    }

    rag_data = {
        "id": "eval-rag-1",
        "question": "What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?",
        "document_id": doc1_id,
        "document_name": "CRISPR_Cas9_Precision_Genome_Editing.pdf",
        "generation_mode": "rag",
        "model_name": "llama3:latest",
        "created_at": "2026-11-18 16:35:12",
        "answer": "Wild-type SpCas9 poses off-target risks at genomic loci containing up to 3 to 5 nucleotide mismatches relative to the single guide RNA. To mitigate off-target mutations by 50 to 1,500 fold, the Cas9 D10A nickase mutant is utilized, introducing single-strand nicks. By pairing two nickases spaced 10 to 30 base pairs apart on opposing strands, targeted double-strand breaks are created with high precision.",
        "retrieved_chunks": [
            {"id": "chk-2", "document_id": doc1_id, "chunk_index": 1, "page_number": 3, "token_count": 280, "text": chunks1[1][5]},
            {"id": "chk-3", "document_id": doc1_id, "chunk_index": 2, "page_number": 4, "token_count": 310, "text": chunks1[2][5]}
        ],
        "response_time_ms": 2420,
        "total_claims": 4,
        "supported_claims_count": 4,
        "unsupported_claims_count": 0,
        "contradicted_claims_count": 0,
        "factual_accuracy": 100.0,
        "hallucination_rate": 0.0,
        "citation_coverage": 0.0,
        "citation_precision": 0.0,
        "factual_consistency_score": 1.0,
        "claims": [
            {
                "id": "clm-rag-1",
                "claim_text": "Wild-type SpCas9 poses off-target risks at loci with up to 3 to 5 nucleotide mismatches.",
                "status": "supported",
                "confidence": 0.99,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches..."],
                "explanation": "Verbatim alignment with retrieved chunk.",
                "citation_valid": False
            },
            {
                "id": "clm-rag-2",
                "claim_text": "Cas9 D10A nickase mutant mitigates off-target mutations by 50-fold to 1,500-fold.",
                "status": "supported",
                "confidence": 0.98,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["...mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant..."],
                "explanation": "Supported by retrieved evidence.",
                "citation_valid": False
            },
            {
                "id": "clm-rag-3",
                "claim_text": "Cas9 D10A creates single-strand DNA nicks rather than double-strand breaks.",
                "status": "supported",
                "confidence": 0.99,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["...which creates single-strand DNA nicks rather than DSBs."],
                "explanation": "Directly supported by Chunk 1.",
                "citation_valid": False
            },
            {
                "id": "clm-rag-4",
                "claim_text": "Paired nickases targeting opposing strands spaced 10 to 30 bp apart reconstruct double-strand breaks with high precision.",
                "status": "supported",
                "confidence": 0.97,
                "evidence_chunk_ids": ["chk-3"],
                "evidence_snippets": ["Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks with high precision."],
                "explanation": "Directly supported by Chunk 2.",
                "citation_valid": False
            }
        ]
    }

    grounded_data = {
        "id": "eval-cit-1",
        "question": "What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?",
        "document_id": doc1_id,
        "document_name": "CRISPR_Cas9_Precision_Genome_Editing.pdf",
        "generation_mode": "citation_grounded",
        "model_name": "llama3:latest",
        "created_at": "2026-11-18 16:35:12",
        "answer": "Wild-type SpCas9 endonuclease introduces off-target cleavage at genomic sites possessing up to 3 to 5 nucleotide mismatches [Chunk 1]. To suppress off-target mutations by 50- to 1,500-fold, the Cas9 D10A nickase mutant was engineered to generate single-strand nicks instead of double-strand breaks [Chunk 1]. Applying paired nickases on opposite strands with a 10 to 30 base pair offset faithfully reconstitutes targeted double-strand breaks [Chunk 2], while off-target solitary nicks are repaired cleanly by base excision repair [Chunk 2]. Furthermore, engineered variants such as eSpCas9(1.1) lower genome-wide off-target cleavages below 0.1% [Chunk 3].",
        "retrieved_chunks": [
            {"id": "chk-2", "document_id": doc1_id, "chunk_index": 1, "page_number": 3, "token_count": 280, "text": chunks1[1][5]},
            {"id": "chk-3", "document_id": doc1_id, "chunk_index": 2, "page_number": 4, "token_count": 310, "text": chunks1[2][5]},
            {"id": "chk-4", "document_id": doc1_id, "chunk_index": 3, "page_number": 7, "token_count": 220, "text": chunks1[3][5]}
        ],
        "response_time_ms": 2750,
        "total_claims": 5,
        "supported_claims_count": 5,
        "unsupported_claims_count": 0,
        "contradicted_claims_count": 0,
        "factual_accuracy": 100.0,
        "hallucination_rate": 0.0,
        "citation_coverage": 100.0,
        "citation_precision": 100.0,
        "factual_consistency_score": 1.0,
        "claims": [
            {
                "id": "clm-cit-1",
                "claim_text": "Wild-type SpCas9 introduces off-target cleavage at sites with up to 3-5 nucleotide mismatches [Chunk 1].",
                "status": "supported",
                "confidence": 1.0,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches..."],
                "explanation": "Verified against Chunk 1. Citation valid.",
                "cited_chunk_indices": [1],
                "citation_valid": True
            },
            {
                "id": "clm-cit-2",
                "claim_text": "Cas9 D10A nickase mutant suppresses off-target mutations by 50- to 1,500-fold by generating single-strand nicks [Chunk 1].",
                "status": "supported",
                "confidence": 0.99,
                "evidence_chunk_ids": ["chk-2"],
                "evidence_snippets": ["...mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant..."],
                "explanation": "Verified against Chunk 1. Citation valid.",
                "cited_chunk_indices": [1],
                "citation_valid": True
            },
            {
                "id": "clm-cit-3",
                "claim_text": "Paired nickases on opposite strands with 10 to 30 bp offset reconstitute targeted double-strand breaks [Chunk 2].",
                "status": "supported",
                "confidence": 1.0,
                "evidence_chunk_ids": ["chk-3"],
                "evidence_snippets": ["Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks..."],
                "explanation": "Verified against Chunk 2. Citation valid.",
                "cited_chunk_indices": [2],
                "citation_valid": True
            },
            {
                "id": "clm-cit-4",
                "claim_text": "Off-target solitary nicks are repaired cleanly by base excision repair [Chunk 2].",
                "status": "supported",
                "confidence": 0.98,
                "evidence_chunk_ids": ["chk-3"],
                "evidence_snippets": ["Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER)..."],
                "explanation": "Verified against Chunk 2. Citation valid.",
                "cited_chunk_indices": [2],
                "citation_valid": True
            },
            {
                "id": "clm-cit-5",
                "claim_text": "Engineered variants such as eSpCas9(1.1) lower genome-wide off-target cleavages below 0.1% [Chunk 3].",
                "status": "supported",
                "confidence": 0.99,
                "evidence_chunk_ids": ["chk-4"],
                "evidence_snippets": ["high-fidelity Cas9 variants (e.g., eSpCas9(1.1) and SpCas9-HF1) reduce genome-wide off-target cleavages below detection limits (<0.1%)"],
                "explanation": "Verified against Chunk 3. Citation valid.",
                "cited_chunk_indices": [3],
                "citation_valid": True
            }
        ]
    }

    cursor.execute("""
    INSERT INTO evaluations (id, question, document_id, document_name, created_at, closed_book_json, rag_json, citation_grounded_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        eval_id,
        "What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?",
        doc1_id,
        "CRISPR_Cas9_Precision_Genome_Editing.pdf",
        "2026-11-18 16:35:12",
        json.dumps(cb_data),
        json.dumps(rag_data),
        json.dumps(grounded_data)
    ))
    conn.commit()

# Document Operations
def insert_document(doc_data: Dict[str, Any], chunks: List[Dict[str, Any]]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO documents (id, filename, file_size, uploaded_at, page_count, chunk_count, status, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        doc_data["id"],
        doc_data["filename"],
        doc_data["file_size"],
        doc_data["uploaded_at"],
        doc_data["page_count"],
        doc_data["chunk_count"],
        doc_data["status"],
        doc_data.get("summary", "")
    ))

    chunk_rows = [
        (c["id"], doc_data["id"], c["chunk_index"], c["page_number"], c["token_count"], c["text"])
        for c in chunks
    ]
    cursor.executemany("""
    INSERT INTO document_chunks (id, document_id, chunk_index, page_number, token_count, text)
    VALUES (?, ?, ?, ?, ?, ?)
    """, chunk_rows)

    conn.commit()
    conn.close()

def list_documents() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents ORDER BY uploaded_at DESC")
    docs = [dict(row) for row in cursor.fetchall()]

    for doc in docs:
        cursor.execute("SELECT * FROM document_chunks WHERE document_id = ? ORDER BY chunk_index ASC", (doc["id"],))
        doc["chunks"] = [dict(r) for r in cursor.fetchall()]

    conn.close()
    return docs

def get_document(doc_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents WHERE id = ?", (doc_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return None
    doc = dict(row)
    cursor.execute("SELECT * FROM document_chunks WHERE document_id = ? ORDER BY chunk_index ASC", (doc_id,))
    doc["chunks"] = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return doc

def delete_document(doc_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM document_chunks WHERE document_id = ?", (doc_id,))
    cursor.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
    conn.commit()
    conn.close()

def get_chunks_for_document(doc_id: str) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM document_chunks WHERE document_id = ? ORDER BY chunk_index ASC", (doc_id,))
    chunks = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return chunks

# Evaluation Operations
def insert_evaluation(eval_data: Dict[str, Any]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO evaluations (id, question, document_id, document_name, created_at, closed_book_json, rag_json, citation_grounded_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        eval_data["id"],
        eval_data["question"],
        eval_data.get("document_id"),
        eval_data.get("document_name"),
        eval_data["created_at"],
        json.dumps(eval_data["closed_book"]),
        json.dumps(eval_data["rag"]),
        json.dumps(eval_data["citation_grounded"])
    ))
    conn.commit()
    conn.close()

def list_evaluations() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM evaluations ORDER BY created_at DESC")
    rows = cursor.fetchall()
    evals = []
    for r in rows:
        evals.append({
            "id": r["id"],
            "question": r["question"],
            "document_id": r["document_id"],
            "document_name": r["document_name"],
            "created_at": r["created_at"],
            "closed_book": json.loads(r["closed_book_json"]),
            "rag": json.loads(r["rag_json"]),
            "citation_grounded": json.loads(r["citation_grounded_json"]),
        })
    conn.close()
    return evals

def compute_benchmark_stats() -> Dict[str, Any]:
    evals = list_evaluations()
    docs = list_documents()

    total_docs = len(docs)
    total_evals = len(evals)

    if total_evals == 0:
        return {
            "total_documents": total_docs,
            "total_questions_evaluated": 0,
            "average_factual_accuracy": 0.0,
            "average_hallucination_rate": 0.0,
            "average_citation_coverage": 0.0,
            "mode_comparison": [
                {"mode": "closed_book", "label": "Closed-Book Generation", "avg_accuracy": 0.0, "avg_hallucination": 0.0, "avg_citation_coverage": 0.0, "avg_latency_ms": 0},
                {"mode": "rag", "label": "RAG Generation", "avg_accuracy": 0.0, "avg_hallucination": 0.0, "avg_citation_coverage": 0.0, "avg_latency_ms": 0},
                {"mode": "citation_grounded", "label": "Citation-Grounded Generation", "avg_accuracy": 0.0, "avg_hallucination": 0.0, "avg_citation_coverage": 0.0, "avg_latency_ms": 0}
            ]
        }

    cb_accs, cb_halls, cb_cits, cb_times = [], [], [], []
    rag_accs, rag_halls, rag_cits, rag_times = [], [], [], []
    cit_accs, cit_halls, cit_cits, cit_times = [], [], [], []

    for ev in evals:
        cb = ev["closed_book"]
        rag = ev["rag"]
        cit = ev["citation_grounded"]

        cb_accs.append(cb["factual_accuracy"])
        cb_halls.append(cb["hallucination_rate"])
        cb_cits.append(cb["citation_coverage"])
        cb_times.append(cb["response_time_ms"])

        rag_accs.append(rag["factual_accuracy"])
        rag_halls.append(rag["hallucination_rate"])
        rag_cits.append(rag["citation_coverage"])
        rag_times.append(rag["response_time_ms"])

        cit_accs.append(cit["factual_accuracy"])
        cit_halls.append(cit["hallucination_rate"])
        cit_cits.append(cit["citation_coverage"])
        cit_times.append(cit["response_time_ms"])

    all_accuracies = cb_accs + rag_accs + cit_accs
    all_hallucinations = cb_halls + rag_halls + cit_halls
    all_citations = cb_cits + rag_cits + cit_cits

    return {
        "total_documents": total_docs,
        "total_questions_evaluated": total_evals,
        "average_factual_accuracy": sum(all_accuracies) / len(all_accuracies),
        "average_hallucination_rate": sum(all_hallucinations) / len(all_hallucinations),
        "average_citation_coverage": sum(all_citations) / len(all_citations),
        "mode_comparison": [
            {
                "mode": "closed_book",
                "label": "Closed-Book Generation",
                "avg_accuracy": sum(cb_accs) / len(cb_accs),
                "avg_hallucination": sum(cb_halls) / len(cb_halls),
                "avg_citation_coverage": sum(cb_cits) / len(cb_cits),
                "avg_latency_ms": int(sum(cb_times) / len(cb_times))
            },
            {
                "mode": "rag",
                "label": "RAG Generation",
                "avg_accuracy": sum(rag_accs) / len(rag_accs),
                "avg_hallucination": sum(rag_halls) / len(rag_halls),
                "avg_citation_coverage": sum(rag_cits) / len(rag_cits),
                "avg_latency_ms": int(sum(rag_times) / len(rag_times))
            },
            {
                "mode": "citation_grounded",
                "label": "Citation-Grounded Generation",
                "avg_accuracy": sum(cit_accs) / len(cit_accs),
                "avg_hallucination": sum(cit_halls) / len(cit_halls),
                "avg_citation_coverage": sum(cit_cits) / len(cit_cits),
                "avg_latency_ms": int(sum(cit_times) / len(cit_times))
            }
        ]
    }
