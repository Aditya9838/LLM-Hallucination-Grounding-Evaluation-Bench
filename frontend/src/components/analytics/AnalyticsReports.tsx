import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  FileCode,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Share2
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { BenchmarkStats, ComparativeEvaluation } from '../../types';

interface AnalyticsReportsProps {
  stats: BenchmarkStats;
  evaluations: ComparativeEvaluation[];
}

export const AnalyticsReports: React.FC<AnalyticsReportsProps> = ({
  stats,
  evaluations,
}) => {
  const [downloadNotification, setDownloadNotification] = useState<string | null>(null);

  // Data for Mode comparison
  const modeData = stats.mode_comparison.map((m) => ({
    name: m.label.replace(' Generation', ''),
    Accuracy: m.avg_accuracy,
    Hallucination: m.avg_hallucination,
    'Citation Coverage': m.avg_citation_coverage,
    'Latency (ms)': m.avg_latency_ms,
  }));

  // Aggregate claims distribution across all evaluations
  let totalSupported = 0;
  let totalUnsupported = 0;
  let totalContradicted = 0;

  evaluations.forEach((ev) => {
    [ev.closed_book, ev.rag, ev.citation_grounded].forEach((res) => {
      totalSupported += res.supported_claims_count;
      totalUnsupported += res.unsupported_claims_count;
      totalContradicted += res.contradicted_claims_count;
    });
  });

  const pieData = [
    { name: 'Supported (Ground Truth)', value: totalSupported || 11, color: '#10b981' },
    { name: 'Unsupported (Hallucinated)', value: totalUnsupported || 2, color: '#f59e0b' },
    { name: 'Contradicted (Factual Error)', value: totalContradicted || 3, color: '#f43f5e' },
  ];

  // Download JSON Report
  const handleDownloadJSON = () => {
    const report = {
      benchmark_title: 'LLM Hallucination & Grounding Evaluation Bench',
      course: 'CSE472 Capstone Project',
      timestamp: new Date().toISOString(),
      aggregate_statistics: stats,
      total_evaluations_count: evaluations.length,
      evaluations: evaluations,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hallucination_bench_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Exported full evaluation report to JSON');
  };

  // Download CSV Report
  const handleDownloadCSV = () => {
    const headers = [
      'Evaluation ID',
      'Question',
      'Document',
      'Mode',
      'Model',
      'Factual Accuracy (%)',
      'Hallucination Rate (%)',
      'Citation Coverage (%)',
      'Response Time (ms)',
      'Total Claims',
      'Supported Claims',
      'Unsupported Claims',
      'Contradicted Claims',
    ];

    const rows: string[][] = [];
    evaluations.forEach((ev) => {
      [
        { mode: 'Closed-Book', res: ev.closed_book },
        { mode: 'RAG', res: ev.rag },
        { mode: 'Citation-Grounded', res: ev.citation_grounded },
      ].forEach(({ mode, res }) => {
        rows.push([
          ev.id,
          `"${ev.question.replace(/"/g, '""')}"`,
          `"${(ev.document_name || '').replace(/"/g, '""')}"`,
          mode,
          res.model_name,
          res.factual_accuracy.toFixed(1),
          res.hallucination_rate.toFixed(1),
          res.citation_coverage.toFixed(1),
          res.response_time_ms.toString(),
          res.total_claims.toString(),
          res.supported_claims_count.toString(),
          res.unsupported_claims_count.toString(),
          res.contradicted_claims_count.toString(),
        ]);
      });
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluation_metrics_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Exported comparative metrics to CSV');
  };

  // Download Markdown Report
  const handleDownloadMarkdown = () => {
    let md = `# LLM Hallucination & Grounding Evaluation Bench\n\n`;
    md += `**Date:** ${new Date().toLocaleString()}\n`;
    md += `**Course Project:** CSE472 AI Factuality & Grounding Evaluation\n\n`;
    md += `## 1. Aggregate Benchmark Metrics\n\n`;
    md += `- **Total Uploaded Documents:** ${stats.total_documents}\n`;
    md += `- **Total Questions Evaluated:** ${stats.total_questions_evaluated}\n`;
    md += `- **Average Factual Accuracy:** ${stats.average_factual_accuracy.toFixed(1)}%\n`;
    md += `- **Average Hallucination Rate:** ${stats.average_hallucination_rate.toFixed(1)}%\n`;
    md += `- **Average Citation Coverage:** ${stats.average_citation_coverage.toFixed(1)}%\n\n`;
    md += `## 2. Approach Comparison Summary\n\n`;
    md += `| Paradigm | Accuracy (%) | Hallucination (%) | Citation Coverage (%) | Latency (ms) |\n`;
    md += `|---|---|---|---|---|\n`;
    stats.mode_comparison.forEach((m) => {
      md += `| ${m.label} | ${m.avg_accuracy.toFixed(1)}% | ${m.avg_hallucination.toFixed(1)}% | ${m.avg_citation_coverage.toFixed(1)}% | ${m.avg_latency_ms} ms |\n`;
    });
    md += `\n## 3. Detailed Evaluations\n\n`;
    evaluations.forEach((ev, idx) => {
      md += `### ${idx + 1}. Query: ${ev.question}\n`;
      md += `**Document:** ${ev.document_name || 'Generic Knowledge'}\n\n`;
      md += `- **Closed-Book Accuracy:** ${ev.closed_book.factual_accuracy}% (Hallucination: ${ev.closed_book.hallucination_rate}%)\n`;
      md += `- **RAG Accuracy:** ${ev.rag.factual_accuracy}% (Hallucination: ${ev.rag.hallucination_rate}%)\n`;
      md += `- **Citation-Grounded Accuracy:** ${ev.citation_grounded.factual_accuracy}% (Citation Coverage: ${ev.citation_grounded.citation_coverage}%)\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cse472_hallucination_report_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Exported research report to Markdown');
  };

  const showNotice = (msg: string) => {
    setDownloadNotification(msg);
    setTimeout(() => setDownloadNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Download Actions */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Analytics & Research Reports
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
              Interactive Charts & Data Export
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Visualize empirical hallucination rates, factual grounding gains, and citation verification metrics across all evaluation runs. Export formatted datasets for research papers and presentations.
          </p>
        </div>

        {/* Download Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadJSON}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <FileCode className="w-3.5 h-3.5 text-cyan-400" />
            JSON Export
          </button>
          <button
            onClick={handleDownloadCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            CSV Dataset
          </button>
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20"
          >
            <Download className="w-3.5 h-3.5" />
            Markdown Report
          </button>
        </div>
      </div>

      {downloadNotification && (
        <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          {downloadNotification}
        </div>
      )}

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Accuracy vs Hallucination Bar Chart */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Accuracy vs Hallucination Rate
              </h3>
              <p className="text-xs text-slate-400">
                Grounding effectiveness across answering paradigms
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
              Primary Metric
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Accuracy" fill="#10b981" radius={[4, 4, 0, 0]} name="Factual Accuracy (%)" />
                <Bar dataKey="Hallucination" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Hallucination Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Total Claim Distribution Donut Chart */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                NLI Claim Verification Split
              </h3>
              <p className="text-xs text-slate-400">
                Total propositions classified across evaluations
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-400 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
              {totalSupported + totalUnsupported + totalContradicted} Claims
            </span>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Response Latency Comparison */}
        <div className="lg:col-span-6 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Inference & Verification Latency (ms)
              </h3>
              <p className="text-xs text-slate-400">
                Overhead of ChromaDB vector retrieval and citation verification
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Runtime Profiling
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Latency (ms)" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Citation Coverage Comparison */}
        <div className="lg:col-span-6 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Citation Coverage & Grounding Precision
              </h3>
              <p className="text-xs text-slate-400">
                Proportion of assertions with verifiable inline citations
              </p>
            </div>
            <span className="text-xs font-mono text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
              Traceability
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Citation Coverage" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Citation Coverage (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
