import time
from typing import Dict, Any, List, Optional
from app.services.vector_store import query_relevant_chunks
from app.services.ollama_client import query_ollama
from app.config import DEFAULT_MODEL

def generate_closed_book(
    question: str,
    model_name: str = DEFAULT_MODEL
) -> Dict[str, Any]:
    """
    Closed-book generation: Answer purely from LLM parametric memory without document retrieval.
    """
    system_prompt = (
        "You are an AI assistant. Answer the user's question directly based purely on your general knowledge. "
        "Do not assume any external documents are provided."
    )
    prompt = f"Question: {question}\n\nAnswer concisely and directly:"

    start_time = time.time()
    answer = query_ollama(
        prompt=prompt,
        system_prompt=system_prompt,
        model=model_name,
        temperature=0.2
    )
    elapsed_ms = int((time.time() - start_time) * 1000)

    return {
        "generation_mode": "closed_book",
        "model_name": model_name,
        "answer": answer,
        "retrieved_chunks": [],
        "response_time_ms": elapsed_ms
    }

def generate_rag(
    question: str,
    document_id: str,
    model_name: str = DEFAULT_MODEL,
    top_k: int = 3
) -> Dict[str, Any]:
    """
    Standard RAG generation: Retrieve top-k chunks from ChromaDB and feed as context.
    """
    start_time = time.time()
    chunks = query_relevant_chunks(question, document_id=document_id, n_results=top_k)

    context_str = "\n\n".join([
        f"--- Reference Passage (Page {c.get('page_number', 1)}) ---\n{c['text']}"
        for c in chunks
    ])

    system_prompt = (
        "You are a factual research assistant. Use the following reference passages to answer the user's question. "
        "Only state facts supported by the provided context. If the context does not contain sufficient details, state what is known."
    )
    prompt = (
        f"Context Passages:\n{context_str}\n\n"
        f"Question: {question}\n\n"
        f"Answer:"
    )

    answer = query_ollama(
        prompt=prompt,
        system_prompt=system_prompt,
        model=model_name,
        temperature=0.1
    )
    elapsed_ms = int((time.time() - start_time) * 1000)

    return {
        "generation_mode": "rag",
        "model_name": model_name,
        "answer": answer,
        "retrieved_chunks": chunks,
        "response_time_ms": elapsed_ms
    }

def generate_citation_grounded(
    question: str,
    document_id: str,
    model_name: str = DEFAULT_MODEL,
    top_k: int = 3
) -> Dict[str, Any]:
    """
    Citation-grounded generation: Retrieve evidence and mandate inline bracketed citations [Chunk X].
    """
    start_time = time.time()
    chunks = query_relevant_chunks(question, document_id=document_id, n_results=top_k)

    context_blocks = []
    for idx, c in enumerate(chunks):
        chunk_num = idx + 1
        context_blocks.append(
            f"[Chunk {chunk_num}] (Page {c.get('page_number', 1)}):\n{c['text']}"
        )
    context_str = "\n\n".join(context_blocks)

    system_prompt = (
        "You are a precision citation-grounded researcher. Answer the question using strictly the provided passages. "
        "CRITICAL REQUIREMENT: For every factual assertion you make, append the specific citation marker like [Chunk 1], [Chunk 2], etc. "
        "Never make an unsupported claim without an inline citation marker. Do not invent chunk numbers."
    )
    prompt = (
        f"Source Passages:\n{context_str}\n\n"
        f"Question: {question}\n\n"
        f"Provide a grounded, cited answer:"
    )

    answer = query_ollama(
        prompt=prompt,
        system_prompt=system_prompt,
        model=model_name,
        temperature=0.1
    )
    elapsed_ms = int((time.time() - start_time) * 1000)

    return {
        "generation_mode": "citation_grounded",
        "model_name": model_name,
        "answer": answer,
        "retrieved_chunks": chunks,
        "response_time_ms": elapsed_ms
    }
