import pymupdf as fitz
from typing import List, Dict, Any, Tuple
import re

def clean_text(text: str) -> str:
    # Remove excessive blank lines and strange non-breaking spaces
    text = re.sub(r'\r\n|\r', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'[ \t]{2,}', ' ', text)
    return text.strip()

def process_pdf(
    pdf_path: str,
    chunk_size_words: int = 300,
    chunk_overlap_words: int = 40
) -> Tuple[List[Dict[str, Any]], int, str]:
    """
    Extracts text from PDF using PyMuPDF (fitz), splits into chunks with page numbers,
    and produces an extractive summary.
    Returns: (chunks_list, total_pages, summary)
    """
    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    page_texts: List[Tuple[int, str]] = []

    for page_idx in range(total_pages):
        page = doc[page_idx]
        text = page.get_text("text")
        cleaned = clean_text(text)
        if cleaned:
            page_texts.append((page_idx + 1, cleaned))

    doc.close()

    if not page_texts:
        return [], total_pages, "Document contains no readable text."

    # Chunking by words with overlap
    chunks: List[Dict[str, Any]] = []
    chunk_index = 0

    for page_num, text in page_texts:
        words = text.split()
        if not words:
            continue

        start = 0
        while start < len(words):
            end = min(start + chunk_size_words, len(words))
            chunk_words = words[start:end]
            chunk_str = " ".join(chunk_words)

            chunks.append({
                "chunk_index": chunk_index,
                "page_number": page_num,
                "token_count": int(len(chunk_words) * 1.3),  # Approx token count
                "text": chunk_str
            })
            chunk_index += 1

            if end == len(words):
                break
            start += (chunk_size_words - chunk_overlap_words)

    # Simple extractive summary from first 2-3 pages
    summary_candidates = [pt[1][:250] for pt in page_texts[:2]]
    summary = " ".join(summary_candidates)
    if len(summary) > 300:
        summary = summary[:297] + "..."

    return chunks, total_pages, summary
