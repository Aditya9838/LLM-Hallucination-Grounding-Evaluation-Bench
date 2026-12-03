import logging
from typing import List, Dict, Any, Optional
from app.config import CHROMADB_DIR, CHROMA_COLLECTION_NAME
from app.database import get_chunks_for_document

logger = logging.getLogger(__name__)

_chroma_client = None
_collection = None

def get_chroma_collection():
    global _chroma_client, _collection
    if _collection is not None:
        return _collection

    try:
        import chromadb
        _chroma_client = chromadb.PersistentClient(path=str(CHROMADB_DIR))
        _collection = _chroma_client.get_or_create_collection(
            name=CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )
        return _collection
    except Exception as e:
        logger.warning(f"ChromaDB initialization failed: {e}. Falling back to SQLite passage lookup.")
        return None

def add_document_chunks_to_vector_store(document_id: str, chunks: List[Dict[str, Any]]):
    collection = get_chroma_collection()
    if collection is None or not chunks:
        return

    ids = [c["id"] for c in chunks]
    documents = [c["text"] for c in chunks]
    metadatas = [
        {
            "document_id": document_id,
            "chunk_index": c["chunk_index"],
            "page_number": c["page_number"],
            "token_count": c.get("token_count", 250)
        }
        for c in chunks
    ]

    try:
        collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas
        )
    except Exception as e:
        logger.error(f"Failed to upsert chunks into ChromaDB: {e}")

def delete_document_from_vector_store(document_id: str):
    collection = get_chroma_collection()
    if collection is None:
        return
    try:
        collection.delete(where={"document_id": document_id})
    except Exception as e:
        logger.warning(f"ChromaDB delete error: {e}")

def query_relevant_chunks(
    query_text: str,
    document_id: Optional[str] = None,
    n_results: int = 3
) -> List[Dict[str, Any]]:
    collection = get_chroma_collection()
    if collection is not None:
        try:
            where_filter = {"document_id": document_id} if document_id else None
            results = collection.query(
                query_texts=[query_text],
                n_results=n_results,
                where=where_filter
            )

            matched_chunks = []
            if results and results.get("ids") and len(results["ids"][0]) > 0:
                for idx, chunk_id in enumerate(results["ids"][0]):
                    doc_text = results["documents"][0][idx] if results.get("documents") else ""
                    meta = results["metadatas"][0][idx] if results.get("metadatas") else {}
                    matched_chunks.append({
                        "id": chunk_id,
                        "document_id": meta.get("document_id", document_id or ""),
                        "chunk_index": meta.get("chunk_index", idx),
                        "page_number": meta.get("page_number", 1),
                        "token_count": meta.get("token_count", 250),
                        "text": doc_text
                    })
                return matched_chunks
        except Exception as e:
            logger.warning(f"Vector search failed in ChromaDB: {e}. Using DB fallback.")

    # Fallback: Query from SQLite chunks
    if document_id:
        db_chunks = get_chunks_for_document(document_id)
        return db_chunks[:n_results]
    return []
