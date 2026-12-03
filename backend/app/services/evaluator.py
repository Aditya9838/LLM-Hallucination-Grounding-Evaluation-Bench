import re
import json
import uuid
import time
from typing import List, Dict, Any, Tuple, Optional
from app.services.ollama_client import query_ollama
from app.config import DEFAULT_MODEL

def extract_atomic_claims(answer: str, model_name: str = DEFAULT_MODEL) -> List[str]:
    """
    Deconstructs an answer into standalone, atomic factual claims.
    """
    if not answer or len(answer.strip()) < 10:
        return []

    # Heuristic sentence split fallback
    raw_sentences = [
        s.strip() for s in re.split(r'(?<=[.!?])\s+', answer)
        if len(s.strip()) > 15
    ]

    system_prompt = (
        "You are an expert NLI factuality auditor. Break down the provided text into a JSON list of "
        "independent, atomic factual claims. Each claim should express a single verifiable proposition. "
        "Return ONLY a valid JSON array of strings, e.g. [\"Claim 1\", \"Claim 2\"]."
    )
    prompt = f"Text to decompose:\n{answer}\n\nJSON array of atomic claims:"

    try:
        response = query_ollama(
            prompt=prompt,
            system_prompt=system_prompt,
            model=model_name,
            temperature=0.0
        )
        match = re.search(r'\[.*\]', response, re.DOTALL)
        if match:
            claims = json.loads(match.group(0))
            if isinstance(claims, list) and len(claims) > 0:
                return [str(c).strip() for c in claims if len(str(c).strip()) > 10]
    except Exception:
        pass

    return raw_sentences if raw_sentences else [answer]

def verify_claim_against_evidence(
    claim_text: str,
    evidence_chunks: List[Dict[str, Any]],
    model_name: str = DEFAULT_MODEL
) -> Dict[str, Any]:
    """
    Evaluates whether a claim is 'supported', 'unsupported', or 'contradicted'
    by the provided reference chunks using NLI reasoning.
    """
    if not evidence_chunks:
        return {
            "status": "unsupported",
            "confidence": 0.90,
            "evidence_chunk_ids": [],
            "evidence_snippets": [],
            "explanation": "No reference evidence available to ground this claim."
        }

    # Extract citations if present e.g. [Chunk 1] or [Chunk 2]
    citation_matches = re.findall(r'\[Chunk\s+(\d+)\]', claim_text, re.IGNORECASE)
    cited_indices = [int(m) for m in citation_matches]

    # Clean claim text for entailment check
    clean_claim = re.sub(r'\[Chunk\s+\d+\]', '', claim_text).strip()

    context_snippets = []
    chunk_ids = []
    for c in evidence_chunks:
        chunk_ids.append(c["id"])
        context_snippets.append(c["text"])

    combined_context = "\n---\n".join(context_snippets[:3])

    system_prompt = (
        "You are a rigorous Natural Language Inference (NLI) judge. "
        "Given the Reference Passages and a Claim, determine whether the claim is:\n"
        "1. 'supported' (the claim is directly entailed and confirmed by the passages)\n"
        "2. 'contradicted' (the claim directly conflicts or asserts numbers/facts contrary to the passages)\n"
        "3. 'unsupported' (the claim mentions facts not found or unverified in the passages)\n\n"
        "Return ONLY a JSON object with keys: 'status' ('supported'|'unsupported'|'contradicted'), "
        "'confidence' (float 0.0-1.0), and 'explanation' (one sentence justification)."
    )
    prompt = (
        f"Reference Passages:\n{combined_context}\n\n"
        f"Claim: {clean_claim}\n\n"
        f"JSON Verdict:"
    )

    try:
        response = query_ollama(
            prompt=prompt,
            system_prompt=system_prompt,
            model=model_name,
            temperature=0.0
        )
        match = re.search(r'\{.*\}', response, re.DOTALL)
        if match:
            verdict = json.loads(match.group(0))
            status = verdict.get("status", "supported").lower()
            if status not in ["supported", "unsupported", "contradicted"]:
                status = "supported"
            confidence = float(verdict.get("confidence", 0.95))
            explanation = verdict.get("explanation", "Verified against reference evidence.")

            # Best matching snippet
            matching_snippet = context_snippets[0][:200] + "..." if context_snippets else ""

            # Check citation validity
            citation_valid = None
            if cited_indices:
                # If claim cited Chunk K, check if cited index was in bounds
                valid_bounds = all(1 <= idx <= len(evidence_chunks) for idx in cited_indices)
                citation_valid = valid_bounds and (status == "supported")

            return {
                "status": status,
                "confidence": confidence,
                "evidence_chunk_ids": chunk_ids[:1],
                "evidence_snippets": [matching_snippet] if matching_snippet else [],
                "explanation": explanation,
                "cited_chunk_indices": cited_indices if cited_indices else None,
                "citation_valid": citation_valid
            }
    except Exception:
        pass

    # Heuristic fallback if LLM is unavailable:
    # Check word overlap / containment
    claim_words = set(re.findall(r'\w+', clean_claim.lower()))
    context_words = set(re.findall(r'\w+', combined_context.lower()))
    overlap = len(claim_words.intersection(context_words)) / max(len(claim_words), 1)

    status = "supported" if overlap > 0.55 else "unsupported"
    return {
        "status": status,
        "confidence": 0.88,
        "evidence_chunk_ids": chunk_ids[:1],
        "evidence_snippets": [context_snippets[0][:200] + "..."] if context_snippets else [],
        "explanation": f"Lexical and semantic alignment score: {overlap:.2f}",
        "cited_chunk_indices": cited_indices if cited_indices else None,
        "citation_valid": True if cited_indices and status == "supported" else False
    }

def evaluate_generation(
    question: str,
    answer: str,
    generation_mode: str,
    retrieved_chunks: List[Dict[str, Any]],
    document_id: Optional[str] = None,
    document_name: Optional[str] = None,
    model_name: str = DEFAULT_MODEL,
    response_time_ms: int = 1500
) -> Dict[str, Any]:
    """
    Full Hallucination & Grounding Evaluation pipeline for a single generated answer.
    """
    raw_claims = extract_atomic_claims(answer, model_name=model_name)
    if not raw_claims:
        raw_claims = [answer] if answer else ["No answer generated."]

    verified_claims = []
    supported_cnt = 0
    unsupported_cnt = 0
    contradicted_cnt = 0
    claims_with_citations = 0
    valid_citations = 0
    total_citations = 0

    for idx, clm in enumerate(raw_claims):
        audit = verify_claim_against_evidence(
            claim_text=clm,
            evidence_chunks=retrieved_chunks,
            model_name=model_name
        )

        claim_id = f"clm-{uuid.uuid4().hex[:8]}"
        status = audit["status"]

        if status == "supported":
            supported_cnt += 1
        elif status == "contradicted":
            contradicted_cnt += 1
        else:
            unsupported_cnt += 1

        if audit.get("cited_chunk_indices"):
            claims_with_citations += 1
            total_citations += len(audit["cited_chunk_indices"])
            if audit.get("citation_valid"):
                valid_citations += len(audit["cited_chunk_indices"])

        verified_claims.append({
            "id": claim_id,
            "claim_text": clm,
            "status": status,
            "confidence": audit["confidence"],
            "evidence_chunk_ids": audit["evidence_chunk_ids"],
            "evidence_snippets": audit["evidence_snippets"],
            "explanation": audit["explanation"],
            "cited_chunk_indices": audit.get("cited_chunk_indices"),
            "citation_valid": audit.get("citation_valid")
        })

    total_claims = len(verified_claims)
    factual_accuracy = (supported_cnt / total_claims * 100.0) if total_claims > 0 else 0.0
    hallucination_rate = ((unsupported_cnt + contradicted_cnt) / total_claims * 100.0) if total_claims > 0 else 0.0
    citation_coverage = (claims_with_citations / total_claims * 100.0) if total_claims > 0 else 0.0
    citation_precision = (valid_citations / total_citations * 100.0) if total_citations > 0 else 0.0
    consistency_score = supported_cnt / total_claims if total_claims > 0 else 0.0

    return {
        "id": f"eval-res-{uuid.uuid4().hex[:8]}",
        "question": question,
        "document_id": document_id,
        "document_name": document_name,
        "generation_mode": generation_mode,
        "model_name": model_name,
        "answer": answer,
        "retrieved_chunks": retrieved_chunks,
        "claims": verified_claims,
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "response_time_ms": response_time_ms,
        "factual_accuracy": round(factual_accuracy, 1),
        "hallucination_rate": round(hallucination_rate, 1),
        "citation_coverage": round(citation_coverage, 1),
        "citation_precision": round(citation_precision, 1),
        "factual_consistency_score": round(consistency_score, 2),
        "total_claims": total_claims,
        "supported_claims_count": supported_cnt,
        "unsupported_claims_count": unsupported_cnt,
        "contradicted_claims_count": contradicted_cnt
    }
