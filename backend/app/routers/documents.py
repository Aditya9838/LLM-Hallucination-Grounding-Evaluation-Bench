import os
import uuid
import time
from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
from app.config import UPLOADS_DIR, DEFAULT_CHUNK_SIZE_WORDS, DEFAULT_CHUNK_OVERLAP_WORDS
from app.services.pdf_processor import process_pdf
from app.services.vector_store import add_document_chunks_to_vector_store, delete_document_from_vector_store
from app.database import (
    insert_document,
    list_documents,
    get_document,
    delete_document,
    get_chunks_for_document
)
from app.models.schemas import DocumentResponse, DocumentChunkSchema

router = APIRouter(prefix="/documents", tags=["Document Management"])

@router.get("", response_model=List[DocumentResponse])
def get_all_documents():
    return list_documents()

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    doc_id = f"doc-{uuid.uuid4().hex[:8]}"
    file_path = UPLOADS_DIR / f"{doc_id}_{file.filename}"

    # Save uploaded file to disk
    contents = await file.read()
    file_size = len(contents)
    with open(file_path, "wb") as f:
        f.write(contents)

    # Extract text with PyMuPDF and chunk
    try:
        raw_chunks, total_pages, summary = process_pdf(
            pdf_path=str(file_path),
            chunk_size_words=DEFAULT_CHUNK_SIZE_WORDS,
            chunk_overlap_words=DEFAULT_CHUNK_OVERLAP_WORDS
        )
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"PDF extraction error with PyMuPDF: {str(e)}")

    formatted_chunks = []
    for c in raw_chunks:
        chunk_id = f"chk-{uuid.uuid4().hex[:8]}"
        formatted_chunks.append({
            "id": chunk_id,
            "document_id": doc_id,
            "chunk_index": c["chunk_index"],
            "page_number": c["page_number"],
            "token_count": c["token_count"],
            "text": c["text"]
        })

    # Index chunks in ChromaDB
    add_document_chunks_to_vector_store(doc_id, formatted_chunks)

    # Persist in SQLite
    doc_data = {
        "id": doc_id,
        "filename": file.filename,
        "file_size": file_size,
        "uploaded_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "page_count": total_pages,
        "chunk_count": len(formatted_chunks),
        "status": "indexed",
        "summary": summary
    }
    insert_document(doc_data, formatted_chunks)

    doc_data["chunks"] = formatted_chunks
    return doc_data

@router.get("/{document_id}/chunks", response_model=List[DocumentChunkSchema])
def get_document_chunks_route(document_id: str):
    chunks = get_chunks_for_document(document_id)
    return chunks

@router.delete("/{document_id}")
def delete_document_route(document_id: str):
    doc = get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete from ChromaDB vector store
    delete_document_from_vector_store(document_id)

    # Delete from SQLite
    delete_document(document_id)

    # Remove file from disk if present
    for fname in os.listdir(UPLOADS_DIR):
        if fname.startswith(document_id):
            try:
                os.remove(UPLOADS_DIR / fname)
            except OSError:
                pass

    return {"success": True, "message": f"Document {document_id} deleted."}
