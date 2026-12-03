import React from 'react';
import { Sparkles, Activity, FileText, Settings, Play } from 'lucide-react';
import { OllamaStatus, BenchmarkStats } from '../../types';

interface HeaderProps {
  ollamaStatus: OllamaStatus;
  stats: BenchmarkStats;
  onOpenSettings: () => void;
  onStartEvaluation: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  ollamaStatus,
  stats,
  onOpenSettings,
  onStartEvaluation,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 glass-panel border-b border-slate-800/80 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">
              LLM Hallucination & Grounding Evaluation Bench
            </h1>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              CSE472 Capstone
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Evidence-Based Factuality, Entailment Verification & Comparative Analysis
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Stats Pill */}
        <div className="hidden lg:flex items-center gap-4 bg-slate-900/60 px-3.5 py-1.5 rounded-xl border border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Indexed Docs:</span>
            <span className="font-semibold text-white">{stats.total_documents}</span>
          </div>
          <div className="w-px h-3.5 bg-slate-800" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-400">Factual Accuracy:</span>
            <span className="font-semibold text-emerald-400">
              {stats.average_factual_accuracy.toFixed(1)}%
            </span>
          </div>
          <div className="w-px h-3.5 bg-slate-800" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-400">Hallucination Rate:</span>
            <span className="font-semibold text-rose-400">
              {stats.average_hallucination_rate.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Ollama Status Pill */}
        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
            ollamaStatus.online
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
          }`}
          title={ollamaStatus.online ? 'Ollama Online' : 'Ollama Offline - Click to configure'}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              ollamaStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <Activity className="w-3.5 h-3.5" />
          <span className="font-mono">
            {ollamaStatus.online ? `Ollama (${ollamaStatus.selected_model})` : 'Ollama Offline'}
          </span>
        </button>

        {/* Start Evaluation Action */}
        <button
          onClick={onStartEvaluation}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Run Evaluation
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 border border-slate-800 transition-colors"
          title="Open Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
