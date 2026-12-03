import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  Eye,
  Layers,
  CheckCircle2,
  Search,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { UploadedDocument } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { ChunkViewerModal } from './ChunkViewerModal';

interface DocumentManagerProps {
  documents: UploadedDocument[];
  onUploadDocument: (file: File) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onSelectForBench: (doc: UploadedDocument) => void;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  documents,
  onUploadDocument,
  onDeleteDocument,
  onSelectForBench,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocForChunks, setSelectedDocForChunks] = useState<UploadedDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        await processUpload(file);
      } else {
        alert('Please upload a PDF document (.pdf)');
      }
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await processUpload(file);
    }
  };

  const processUpload = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(15);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 150);

    try {
      await onUploadDocument(file);
      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
    } catch (err: unknown) {
      clearInterval(interval);
      setIsUploading(false);
      setUploadProgress(0);
      const message = err instanceof Error ? err.message : 'Upload failed';
      alert(`Upload error: ${message}`);
    }
  };

  const filteredDocs = documents.filter(
    (d) =>
      d.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.summary?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Document Knowledge Base
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
              ChromaDB Persistent Store
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Upload source PDFs. The backend parses text with PyMuPDF, chunks passages into semantically coherent segments, generates 384-dimensional dense vectors with Sentence Transformers, and indexes them in ChromaDB.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-xs text-slate-300">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Collection: <strong className="text-white">rag_grounding_bench</strong></span>
          </div>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleFileDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`glass-panel p-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 text-center relative overflow-hidden group ${
          isDragging
            ? 'border-cyan-500 bg-cyan-950/20 scale-[1.01]'
            : 'border-slate-700/80 hover:border-cyan-500/50 hover:bg-slate-900/40'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div className="max-w-md mx-auto space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto transition-transform group-hover:scale-110 shadow-lg shadow-cyan-500/10">
            <UploadCloud className="w-7 h-7" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">
              Drop your PDF research document here, or <span className="text-cyan-400 underline decoration-cyan-400/50 underline-offset-4">browse</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Supports technical papers, legal filings, financial reports, and medical guidelines (PDF up to 50MB)
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400 font-mono pt-1">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> PyMuPDF Text Extraction
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Sentence Transformers
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> ChromaDB Vector Index
            </span>
          </div>

          {isUploading && (
            <div className="pt-4 max-w-xs mx-auto">
              <div className="flex items-center justify-between text-xs text-cyan-400 mb-1 font-mono">
                <span>Indexing PDF chunks...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Indexed Documents ({documents.length})
            </h3>
            <p className="text-xs text-slate-400">
              Vectorized documents available for RAG and Grounding verification
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-300">No documents uploaded yet</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Upload a PDF document above to begin chunking and vectorizing evidence for hallucination evaluation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="pb-3 font-semibold">Document Name</th>
                  <th className="pb-3 font-semibold">Pages / Chunks</th>
                  <th className="pb-3 font-semibold">File Size</th>
                  <th className="pb-3 font-semibold">Upload Date</th>
                  <th className="pb-3 font-semibold text-center">Vector Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-800 text-cyan-400 border border-slate-700">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-200 block truncate max-w-xs">
                            {doc.filename}
                          </span>
                          {doc.summary && (
                            <span className="text-[11px] text-slate-400 line-clamp-1 max-w-md">
                              {doc.summary}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                          {doc.page_count} pages
                        </span>
                        <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[11px] border border-cyan-500/20">
                          {doc.chunk_count} chunks
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-slate-400">
                      {(doc.file_size / (1024 * 1024)).toFixed(2)} MB
                    </td>
                    <td className="py-3.5 pr-4 text-slate-400 font-mono text-[11px]">
                      {doc.uploaded_at}
                    </td>
                    <td className="py-3.5 text-center">
                      <StatusBadge status={doc.status} size="sm" />
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        onClick={() => setSelectedDocForChunks(doc)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        title="Inspect Chunks in ChromaDB"
                      >
                        <Layers className="w-3.5 h-3.5 text-cyan-400" />
                        Inspect Chunks
                      </button>
                      <button
                        onClick={() => onSelectForBench(doc)}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        title="Evaluate this document in Bench"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Evaluate
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete document "${doc.filename}" and remove embeddings from ChromaDB?`)) {
                            onDeleteDocument(doc.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Chunk Viewer Modal */}
      <ChunkViewerModal
        document={selectedDocForChunks}
        isOpen={selectedDocForChunks !== null}
        onClose={() => setSelectedDocForChunks(null)}
      />
    </div>
  );
};
