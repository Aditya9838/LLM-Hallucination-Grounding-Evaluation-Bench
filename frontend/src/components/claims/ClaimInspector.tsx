import React, { useState } from 'react';
import {
  CheckCheck,
  Search,
  Filter,
  Layers,
  FileText,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Hash,
  ExternalLink,
  BookmarkCheck
} from 'lucide-react';
import { ComparativeEvaluation, ClaimVerification, ClaimStatus, GenerationMode } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface ClaimInspectorProps {
  evaluation: ComparativeEvaluation | null;
}

export const ClaimInspector: React.FC<ClaimInspectorProps> = ({ evaluation }) => {
  const [selectedStatus, setSelectedStatus] = useState<ClaimStatus | 'all'>('all');
  const [selectedMode, setSelectedMode] = useState<GenerationMode | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!evaluation) {
    return (
      <div className="glass-panel p-12 text-center rounded-2xl">
        <CheckCheck className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white">No Evaluation Selected</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Please run an evaluation or select one from the Dashboard to inspect decomposed atomic claims, NLI entailment verdicts, and evidence matches.
        </p>
      </div>
    );
  }

  // Flatten all claims from the 3 approaches with their approach tag
  const allClaims: {
    claim: ClaimVerification;
    mode: GenerationMode;
    modeLabel: string;
  }[] = [
    ...evaluation.closed_book.claims.map((c) => ({
      claim: c,
      mode: 'closed_book' as GenerationMode,
      modeLabel: 'Closed-Book',
    })),
    ...evaluation.rag.claims.map((c) => ({
      claim: c,
      mode: 'rag' as GenerationMode,
      modeLabel: 'RAG Generation',
    })),
    ...evaluation.citation_grounded.claims.map((c) => ({
      claim: c,
      mode: 'citation_grounded' as GenerationMode,
      modeLabel: 'Citation-Grounded',
    })),
  ];

  const filteredClaims = allClaims.filter((item) => {
    const matchesStatus = selectedStatus === 'all' || item.claim.status === selectedStatus;
    const matchesMode = selectedMode === 'all' || item.mode === selectedMode;
    const matchesSearch =
      item.claim.claim_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.claim.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.claim.evidence_snippets.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesMode && matchesSearch;
  });

  const countByStatus = {
    supported: allClaims.filter((c) => c.claim.status === 'supported').length,
    unsupported: allClaims.filter((c) => c.claim.status === 'unsupported').length,
    contradicted: allClaims.filter((c) => c.claim.status === 'contradicted').length,
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                NLI Claim-to-Evidence Inspector
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
                Atomic Proposition Audit
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Natural Language Inference (NLI) claims verification. Each generated answer is broken down into independent propositions, embedded against ChromaDB chunks, and classified as Supported (Entailment), Unsupported (Neutral/Missing), or Contradicted.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
              {countByStatus.supported} Supported
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              {countByStatus.unsupported} Unsupported
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono">
              {countByStatus.contradicted} Contradicted
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filters */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                selectedStatus === 'all'
                  ? 'bg-cyan-500 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Statuses ({allClaims.length})
            </button>
            <button
              onClick={() => setSelectedStatus('supported')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedStatus === 'supported'
                  ? 'bg-emerald-500 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Supported ({countByStatus.supported})
            </button>
            <button
              onClick={() => setSelectedStatus('unsupported')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedStatus === 'unsupported'
                  ? 'bg-amber-500 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Unsupported ({countByStatus.unsupported})
            </button>
            <button
              onClick={() => setSelectedStatus('contradicted')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedStatus === 'contradicted'
                  ? 'bg-rose-500 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Contradicted ({countByStatus.contradicted})
            </button>
          </div>

          {/* Mode Filter */}
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value as GenerationMode | 'all')}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Paradigms</option>
            <option value="closed_book">Closed-Book</option>
            <option value="rag">RAG Generation</option>
            <option value="citation_grounded">Citation-Grounded</option>
          </select>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search claim text or evidence..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {filteredClaims.map((item, idx) => {
          const { claim, mode, modeLabel } = item;
          const modeBadgeColors = {
            closed_book: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
            rag: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
            citation_grounded: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          }[mode];

          return (
            <div
              key={claim.id || idx}
              className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-all space-y-3"
            >
              {/* Claim Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${modeBadgeColors}`}
                  >
                    {modeLabel}
                  </span>
                  <StatusBadge status={claim.status} size="sm" />
                  <span className="text-xs text-slate-400 font-mono">
                    Entailment Confidence: {(claim.confidence * 100).toFixed(0)}%
                  </span>
                </div>

                {claim.citation_valid !== undefined && (
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 ${
                      claim.citation_valid
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    Citation Grounding: {claim.citation_valid ? 'Valid Match' : 'Invalid / Mismatch'}
                  </span>
                )}
              </div>

              {/* Claim Statement */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-100 text-xs leading-relaxed font-medium">
                "{claim.claim_text}"
              </div>

              {/* NLI Reasoning Explanation */}
              <div className="text-xs text-slate-300 bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                <span className="font-semibold text-slate-400 uppercase text-[10px] tracking-wider block mb-1">
                  NLI Entailment Reasoning
                </span>
                <p className="leading-relaxed">{claim.explanation}</p>
              </div>

              {/* Evidence Snippet */}
              {claim.evidence_snippets && claim.evidence_snippets.length > 0 && (
                <div className="text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="font-semibold text-cyan-400 uppercase text-[10px] tracking-wider block mb-1 flex items-center gap-1.5">
                    <FileText className="w-3 h-3" />
                    Retrieved Ground-Truth Passage (ChromaDB Chunk)
                  </span>
                  <p className="text-slate-300 font-mono text-[11px] leading-relaxed italic border-l-2 border-cyan-500 pl-3 py-0.5">
                    "{claim.evidence_snippets[0]}"
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {filteredClaims.length === 0 && (
          <div className="glass-panel p-12 text-center rounded-2xl">
            <Filter className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-white">No claims match current filters</h4>
            <p className="text-xs text-slate-400 mt-1">
              Try adjusting the status or paradigm filter, or clear your search query.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
