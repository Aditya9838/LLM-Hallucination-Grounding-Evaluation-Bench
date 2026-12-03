import React, { useState } from 'react';
import {
  Columns3,
  Clock,
  ShieldCheck,
  AlertOctagon,
  BookOpenCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  FileText,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ComparativeEvaluation, EvaluationResult, ClaimVerification } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { ProgressBar } from '../common/ProgressBar';

interface ModelComparisonViewProps {
  evaluation: ComparativeEvaluation | null;
  onInspectClaims: (evalResult: EvaluationResult) => void;
}

export const ModelComparisonView: React.FC<ModelComparisonViewProps> = ({
  evaluation,
  onInspectClaims,
}) => {
  const [copiedMode, setCopiedMode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'annotated' | 'claims_only' | 'raw_text'>('annotated');
  const [expandedClaimId, setExpandedClaimId] = useState<string | null>(null);

  if (!evaluation) {
    return (
      <div className="glass-panel p-12 text-center rounded-2xl">
        <Columns3 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white">No Evaluation Selected for Comparison</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Run a 3-approach evaluation from the Evaluation Bench, or select a previous run from the Dashboard to compare Closed-Book vs RAG vs Citation-Grounded models.
        </p>
      </div>
    );
  }

  const copyToClipboard = (text: string, mode: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2000);
  };

  const renderApproachColumn = (
    title: string,
    modeKey: 'closed_book' | 'rag' | 'citation_grounded',
    result: EvaluationResult,
    accent: {
      border: string;
      headerBg: string;
      badgeText: string;
      badgeBg: string;
      tagColor: string;
    }
  ) => {
    return (
      <div
        className={`glass-panel rounded-2xl flex flex-col border ${accent.border} overflow-hidden shadow-xl`}
      >
        {/* Column Header */}
        <div className={`p-4 border-b border-slate-800 ${accent.headerBg}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${accent.tagColor}`}>
              {title}
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${accent.badgeBg} ${accent.badgeText}`}
            >
              {result.model_name}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {result.response_time_ms} ms
            </span>
            <span>
              {result.total_claims} claims ({result.supported_claims_count} supp, {result.unsupported_claims_count} unsupp, {result.contradicted_claims_count} contra)
            </span>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/60 border-b border-slate-800 text-center">
          <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Accuracy</span>
            <span className="text-sm font-extrabold text-emerald-400 font-mono">
              {result.factual_accuracy.toFixed(0)}%
            </span>
          </div>

          <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Hallucination</span>
            <span className="text-sm font-extrabold text-rose-400 font-mono">
              {result.hallucination_rate.toFixed(0)}%
            </span>
          </div>

          <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Citation Cov.</span>
            <span className="text-sm font-extrabold text-amber-400 font-mono">
              {result.citation_coverage.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Progress bars */}
        <div className="p-3 bg-slate-900/40 border-b border-slate-800 space-y-2">
          <ProgressBar
            value={result.factual_accuracy}
            label="Factual Consistency"
            variant="emerald"
            height="sm"
          />
          <ProgressBar
            value={result.hallucination_rate}
            label="Hallucination Exposure"
            variant="rose"
            height="sm"
          />
        </div>

        {/* Generated Answer Content */}
        <div className="p-4 flex-1 flex flex-col space-y-4 overflow-y-auto max-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Generated Completion
              </span>
              <button
                onClick={() => copyToClipboard(result.answer, modeKey)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 text-[11px] flex items-center gap-1"
                title="Copy Answer"
              >
                {copiedMode === modeKey ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedMode === modeKey ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-200 leading-relaxed font-sans selection:bg-cyan-500/30">
              {result.answer}
            </div>
          </div>

          {/* Claims Deconstruction */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Decomposed Claims ({result.claims.length})
              </span>
            </div>

            <div className="space-y-2">
              {result.claims.map((claim) => {
                const isExpanded = expandedClaimId === claim.id;
                return (
                  <div
                    key={claim.id}
                    className={`p-2.5 rounded-xl border text-xs transition-all ${
                      claim.status === 'supported'
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : claim.status === 'contradicted'
                        ? 'bg-rose-950/20 border-rose-500/30'
                        : 'bg-amber-950/20 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <StatusBadge status={claim.status} size="sm" />
                      <button
                        onClick={() => setExpandedClaimId(isExpanded ? null : claim.id)}
                        className="text-slate-400 hover:text-white p-0.5"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    <p className="text-slate-200 text-[11px] leading-snug">
                      "{claim.claim_text}"
                    </p>

                    {isExpanded && (
                      <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5 text-[10px]">
                        <p className="text-slate-400">
                          <strong className="text-slate-300">NLI Audit:</strong> {claim.explanation}
                        </p>
                        {claim.evidence_snippets.length > 0 && (
                          <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                            <span className="text-slate-400 block mb-0.5">Evidence Match:</span>
                            {claim.evidence_snippets[0]}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-center">
          <button
            onClick={() => onInspectClaims(result)}
            className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            Deep-Dive Claim Audit
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Details Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
              Side-by-Side Tri-Paradigm Comparison
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ID: {evaluation.id}
            </span>
          </div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Query: "{evaluation.question}"
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Document: <strong className="text-slate-200">{evaluation.document_name || 'Generic Knowledge'}</strong></span>
            <span>•</span>
            <span>Evaluated at: {evaluation.created_at}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Total Claims Verified:</span>
          <span className="text-xs font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
            {evaluation.closed_book.total_claims +
              evaluation.rag.total_claims +
              evaluation.citation_grounded.total_claims}
          </span>
        </div>
      </div>

      {/* 3-Column Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {renderApproachColumn('1. Closed-Book Generation', 'closed_book', evaluation.closed_book, {
          border: 'border-rose-500/30',
          headerBg: 'bg-rose-950/20',
          badgeText: 'text-rose-300',
          badgeBg: 'bg-rose-500/20',
          tagColor: 'text-rose-400',
        })}

        {renderApproachColumn('2. RAG Generation', 'rag', evaluation.rag, {
          border: 'border-amber-500/30',
          headerBg: 'bg-amber-950/20',
          badgeText: 'text-amber-300',
          badgeBg: 'bg-amber-500/20',
          tagColor: 'text-amber-400',
        })}

        {renderApproachColumn(
          '3. Citation-Grounded Generation',
          'citation_grounded',
          evaluation.citation_grounded,
          {
            border: 'border-emerald-500/30',
            headerBg: 'bg-emerald-950/20',
            badgeText: 'text-emerald-300',
            badgeBg: 'bg-emerald-500/20',
            tagColor: 'text-emerald-400',
          }
        )}
      </div>
    </div>
  );
};
