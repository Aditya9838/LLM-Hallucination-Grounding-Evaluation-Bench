import React, { useState } from 'react';
import { X, Search, Layers, FileText, Hash, Bookmark } from 'lucide-react';
import { UploadedDocument, DocumentChunk } from '../../types';

interface ChunkViewerModalProps {
  document: UploadedDocument | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ChunkViewerModal: React.FC<ChunkViewerModalProps> = ({
  document,
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChunkIndex, setSelectedChunkIndex] = useState<number | null>(null);

  if (!isOpen || !document) return null;

  const chunks = document.chunks || [];
  const filteredChunks = chunks.filter(
    (c) =>
      c.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.page_number.toString().includes(searchQuery) ||
      `chunk ${c.chunk_index}`.includes(searchQuery.toLowerCase())
  );

  const activeChunk = selectedChunkIndex !== null 
    ? chunks[selectedChunkIndex] 
    : chunks[0] || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  ChromaDB Vector Chunks
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
                  {chunks.length} Chunks Indexed
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                <span className="text-slate-300 font-medium">{document.filename}</span>
                <span>•</span>
                <span>{document.page_count} Pages</span>
                <span>•</span>
                <span>PyMuPDF Text Extraction</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Split view of Chunks List & Chunk Inspector */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Chunk Navigation List */}
          <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-950/40 shrink-0">
            <div className="p-3 border-b border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter chunks or pages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {filteredChunks.map((chunk, idx) => {
                const isSelected = activeChunk?.id === chunk.id;
                return (
                  <button
                    key={chunk.id || idx}
                    onClick={() => setSelectedChunkIndex(chunk.chunk_index)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all ${
                      isSelected
                        ? 'bg-cyan-500/15 border border-cyan-500/30 text-white shadow-sm'
                        : 'bg-slate-900/60 hover:bg-slate-850 border border-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-semibold text-cyan-400 text-[11px] flex items-center gap-1">
                        <Bookmark className="w-3 h-3" />
                        Chunk #{chunk.chunk_index}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Page {chunk.page_number}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-slate-400 text-[11px] leading-relaxed">
                      {chunk.text}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{chunk.token_count || 250} tokens</span>
                      <span className="text-emerald-400">384-dim embed</span>
                    </div>
                  </button>
                );
              })}

              {filteredChunks.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400">
                  No matching chunks found.
                </div>
              )}
            </div>
          </div>

          {/* Right: Active Chunk Detailed View */}
          <div className="flex-1 flex flex-col overflow-y-auto p-6 bg-slate-900/40">
            {activeChunk ? (
              <div className="space-y-4 max-w-3xl">
                <div className="flex items-center justify-between bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white">
                      Chunk #{activeChunk.chunk_index}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      Page {activeChunk.page_number}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
                      {activeChunk.token_count || 250} Tokens
                    </span>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                    <Hash className="w-3.5 h-3.5" />
                    ChromaDB Vector ID: {activeChunk.id}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Extracted Passage Text (PyMuPDF Cleaned)
                  </label>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs leading-relaxed font-mono whitespace-pre-wrap selection:bg-cyan-500/30">
                    {activeChunk.text}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                  <span className="font-semibold text-slate-300 block">
                    Vector Embedding Specifications:
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-slate-400 font-mono text-[11px]">
                    <div>
                      <span className="text-slate-400">Model:</span> sentence-transformers/all-MiniLM-L6-v2
                    </div>
                    <div>
                      <span className="text-slate-400">Distance Metric:</span> Cosine Similarity
                    </div>
                    <div>
                      <span className="text-slate-400">Embedding Dim:</span> 384
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-xs">
                Select a chunk from the left panel to inspect its text and vector metadata.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
