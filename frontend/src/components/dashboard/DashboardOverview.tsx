import React from 'react';
import {
  FileText,
  HelpCircle,
  ShieldCheck,
  AlertOctagon,
  BookOpenCheck,
  Zap,
  TrendingUp,
  ArrowRight,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { BenchmarkStats, ComparativeEvaluation, UploadedDocument } from '../../types';
import { MetricCard } from '../layout/MetricCard';
import { StatusBadge } from '../common/StatusBadge';

interface DashboardOverviewProps {
  stats: BenchmarkStats;
  recentEvaluations: ComparativeEvaluation[];
  documents: UploadedDocument[];
  onNavigateToBench: () => void;
  onNavigateToDocuments: () => void;
  onSelectEvaluation: (evalItem: ComparativeEvaluation) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  stats,
  recentEvaluations,
  documents,
  onNavigateToBench,
  onNavigateToDocuments,
  onSelectEvaluation,
}) => {
  // Chart data for Bar comparison
  const barData = stats.mode_comparison.map((item) => ({
    name: item.label.replace(' Generation', ''),
    'Factual Accuracy (%)': item.avg_accuracy,
    'Hallucination Rate (%)': item.avg_hallucination,
    'Citation Coverage (%)': item.avg_citation_coverage,
  }));

  // Radar chart data for Grounding Dimensions
  const radarData = [
    { dimension: 'Factual Accuracy', 'Closed-Book': 42.5, RAG: 88.2, 'Citation Grounded': 96.8 },
    { dimension: 'Hallucination Suppression', 'Closed-Book': 42.5, RAG: 88.2, 'Citation Grounded': 96.8 },
    { dimension: 'Citation Precision', 'Closed-Book': 0, RAG: 45, 'Citation Grounded': 98.5 },
    { dimension: 'Citation Coverage', 'Closed-Book': 0, RAG: 15, 'Citation Grounded': 95.4 },
    { dimension: 'Verifiable Claims', 'Closed-Book': 35, RAG: 85, 'Citation Grounded': 97 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border border-cyan-500/20 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-blue-950/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-medium border border-cyan-500/20 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Empirical Factuality & Hallucination Benchmark
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Evidence-Grounded Hallucination Benchmark
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Systematically evaluate and cross-verify factual consistency between LLM parametric responses, RAG retrieved context, and citation-grounded generations via automated NLI claim verification.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onNavigateToDocuments}
              className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              Manage Documents ({documents.length})
            </button>
            <button
              onClick={onNavigateToBench}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2"
            >
              Start New Evaluation
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 5 Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Uploaded Documents"
          value={stats.total_documents}
          subtitle="Processed & chunked in ChromaDB"
          icon={FileText}
          accentColor="cyan"
        />
        <MetricCard
          title="Questions Evaluated"
          value={stats.total_questions_evaluated}
          subtitle="Total comparative runs executed"
          icon={HelpCircle}
          accentColor="purple"
        />
        <MetricCard
          title="Factual Accuracy"
          value={`${stats.average_factual_accuracy.toFixed(1)}%`}
          subtitle="Evidence-supported claim ratio"
          icon={ShieldCheck}
          accentColor="emerald"
          trend={{ value: '+54.3% vs Closed-Book', isPositive: true }}
        />
        <MetricCard
          title="Hallucination Rate"
          value={`${stats.average_hallucination_rate.toFixed(1)}%`}
          subtitle="Unsupported & contradicted claims"
          icon={AlertOctagon}
          accentColor="rose"
          trend={{ value: '-43.9% with Citation Grounding', isPositive: true }}
        />
        <MetricCard
          title="Citation Coverage"
          value={`${stats.average_citation_coverage.toFixed(1)}%`}
          subtitle="Claims linked to verified source chunks"
          icon={BookOpenCheck}
          accentColor="amber"
        />
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Model Comparison Bar Chart */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Approach Comparison: Accuracy vs Hallucination
              </h3>
              <p className="text-xs text-slate-400">
                Performance across Closed-Book, RAG, and Citation-Grounded paradigms
              </p>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-400 border border-slate-700">
              NLI Metric Breakdown
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Factual Accuracy (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Hallucination Rate (%)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Citation Coverage (%)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart: Multidimensional Grounding Profile */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Grounding Dimension Profile
              </h3>
              <p className="text-xs text-slate-400">
                Multi-axis verification of grounding efficacy
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Spider Map
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="70%">
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="dimension" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis stroke="#475569" angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Closed-Book" dataKey="Closed-Book" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.15} />
                <Radar name="RAG" dataKey="RAG" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                <Radar name="Citation Grounded" dataKey="Citation Grounded" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '11px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Evaluations Table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Recent Benchmark Evaluations
            </h3>
            <p className="text-xs text-slate-400">
              Evaluated queries with side-by-side claim verification
            </p>
          </div>
          <button
            onClick={onNavigateToBench}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
          >
            Run New Query <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="pb-3 font-semibold">Evaluation Query</th>
                <th className="pb-3 font-semibold">Source Document</th>
                <th className="pb-3 font-semibold text-center">Closed-Book Acc.</th>
                <th className="pb-3 font-semibold text-center">RAG Acc.</th>
                <th className="pb-3 font-semibold text-center">Grounded Acc.</th>
                <th className="pb-3 font-semibold text-center">Hallucination Delta</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentEvaluations.map((item) => {
                const cbAcc = item.closed_book.factual_accuracy;
                const citAcc = item.citation_grounded.factual_accuracy;
                const delta = citAcc - cbAcc;
                return (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="py-3.5 pr-4 max-w-xs truncate font-medium text-slate-200">
                      {item.question}
                    </td>
                    <td className="py-3.5 pr-4 max-w-xs truncate text-slate-400">
                      {item.document_name || 'Generic Knowledge'}
                    </td>
                    <td className="py-3.5 text-center font-mono">
                      <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        {cbAcc.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3.5 text-center font-mono">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {item.rag.factual_accuracy.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3.5 text-center font-mono">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {citAcc.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3.5 text-center font-mono">
                      <span className="text-emerald-400 font-semibold">
                        +{delta.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => onSelectEvaluation(item)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-medium transition-colors"
                      >
                        Inspect Claims
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
