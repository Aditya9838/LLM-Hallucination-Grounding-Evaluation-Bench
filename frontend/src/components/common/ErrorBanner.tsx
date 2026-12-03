import React, { useState } from 'react';
import { AlertCircle, Terminal, Copy, Check, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { OllamaStatus } from '../../types';

interface ErrorBannerProps {
  ollamaStatus: OllamaStatus;
  onRefresh: () => void;
  onOpenSettings: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  ollamaStatus,
  onRefresh,
  onOpenSettings,
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  if (ollamaStatus.online) {
    return null;
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 mb-6 backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-amber-200">
                Ollama Service Offline – Operating in Benchmark Simulation Mode
              </h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                {ollamaStatus.base_url}
              </span>
            </div>
            <p className="text-xs text-amber-300/80 mt-1">
              Real-time Ollama daemon was not detected. You can test and inspect all benchmark features, claim verification graphs, and metrics immediately. When ready, start Ollama locally.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {expanded ? 'Hide Guide' : 'Setup Guide'}
          </button>
          <button
            onClick={onRefresh}
            className="text-xs text-amber-300 hover:text-white px-3 py-1.5 rounded-lg border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
          >
            Retry Check
          </button>
          <button
            onClick={onOpenSettings}
            className="text-xs text-white bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            Configure
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-amber-500/20 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-amber-400" />
                Step 1: Install & Start Ollama
              </span>
              <a
                href="https://ollama.com/download"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline flex items-center gap-1"
              >
                Download Ollama <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-slate-400 mb-2">
              After installing Ollama on Windows, run the daemon in PowerShell:
            </p>
            <div className="flex items-center justify-between bg-black/60 px-3 py-2 rounded-lg font-mono text-cyan-300 border border-slate-800">
              <span>ollama serve</span>
              <button
                onClick={() => copyToClipboard('ollama serve', 'serve')}
                className="text-slate-400 hover:text-white"
                title="Copy command"
              >
                {copied === 'serve' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Step 2: Pull Default LLM Model
              </span>
              <span className="text-slate-400">e.g. Llama 3 (8B)</span>
            </div>
            <p className="text-slate-400 mb-2">
              Pull any model you prefer (llama3, mistral, gemma2, or phi3):
            </p>
            <div className="flex items-center justify-between bg-black/60 px-3 py-2 rounded-lg font-mono text-emerald-300 border border-slate-800">
              <span>ollama pull llama3</span>
              <button
                onClick={() => copyToClipboard('ollama pull llama3', 'pull')}
                className="text-slate-400 hover:text-white"
                title="Copy command"
              >
                {copied === 'pull' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
