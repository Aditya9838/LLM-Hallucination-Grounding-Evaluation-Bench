import React, { useState } from 'react';
import {
  X,
  Settings as SettingsIcon,
  Activity,
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Layers,
  Database,
  Cpu,
  RefreshCw
} from 'lucide-react';
import { OllamaStatus } from '../../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  ollamaStatus: OllamaStatus;
  onRefreshOllama: () => Promise<void>;
  onUpdateSettings: (settings: {
    ollamaUrl: string;
    selectedModel: string;
    chunkSize: number;
    chunkOverlap: number;
  }) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  ollamaStatus,
  onRefreshOllama,
  onUpdateSettings,
}) => {
  const [ollamaUrl, setOllamaUrl] = useState(ollamaStatus.base_url || 'http://localhost:11434');
  const [selectedModel, setSelectedModel] = useState(ollamaStatus.selected_model || 'llama3:latest');
  const [chunkSize, setChunkSize] = useState(300);
  const [chunkOverlap, setChunkOverlap] = useState(40);
  const [isTesting, setIsTesting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    await onRefreshOllama();
    setIsTesting(false);
  };

  const handleSave = () => {
    onUpdateSettings({
      ollamaUrl,
      selectedModel,
      chunkSize,
      chunkOverlap,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Benchmark Configuration & Services
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure Ollama LLM endpoint, Sentence Transformers, and ChromaDB vector store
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

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Section 1: Ollama LLM Connection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                Ollama LLM Service
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-mono flex items-center gap-1.5 ${
                  ollamaStatus.online
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    ollamaStatus.online ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {ollamaStatus.online ? 'Online' : 'Offline / Simulated Mode'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] text-slate-400 font-medium block mb-1">
                  Ollama Base URL
                </label>
                <input
                  type="text"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">
                  Connection Check
                </label>
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  {isTesting ? 'Checking...' : 'Test Connection'}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 font-medium block mb-1">
                Default LLM Model Name
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
              >
                {ollamaStatus.available_models.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {/* Ollama Setup Instructions */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Quick Windows Setup Commands
                </span>
                <a
                  href="https://ollama.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  ollama.com <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="flex items-center justify-between bg-black/60 px-3 py-1.5 rounded-lg font-mono text-[11px] text-cyan-300 border border-slate-800">
                <span>ollama serve</span>
                <button
                  onClick={() => copyToClipboard('ollama serve', 'serve_cmd')}
                  className="text-slate-400 hover:text-white"
                >
                  {copied === 'serve_cmd' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              <div className="flex items-center justify-between bg-black/60 px-3 py-1.5 rounded-lg font-mono text-[11px] text-emerald-300 border border-slate-800">
                <span>ollama pull llama3</span>
                <button
                  onClick={() => copyToClipboard('ollama pull llama3', 'pull_cmd')}
                  className="text-slate-400 hover:text-white"
                >
                  {copied === 'pull_cmd' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: ChromaDB & Embeddings */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              ChromaDB & Sentence Transformers
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">
                  Chunk Size (Target Words)
                </label>
                <input
                  type="number"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Number(e.target.value))}
                  min={100}
                  max={800}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Default: 300 words</span>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">
                  Chunk Overlap (Words)
                </label>
                <input
                  type="number"
                  value={chunkOverlap}
                  onChange={(e) => setChunkOverlap(Number(e.target.value))}
                  min={10}
                  max={150}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Default: 40 words</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Embedding Model:</span>
                <span className="font-mono text-cyan-400">sentence-transformers/all-MiniLM-L6-v2</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Persistent Storage:</span>
                <span className="font-mono text-emerald-400">backend/data/chromadb</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-3 bg-slate-950/60">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-lg shadow-cyan-500/20 transition-all"
          >
            Save & Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};
