import React, { useState } from 'react';
import {
  Play,
  Sparkles,
  FileText,
  HelpCircle,
  Cpu,
  CheckCircle2,
  Clock,
  Layers,
  ShieldAlert,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import {
  UploadedDocument,
  ComparativeEvaluation,
  BenchmarkQuestionSample,
  OllamaStatus
} from '../../types';
import { sampleQuestions } from '../../services/mockData';

interface EvaluationBenchProps {
  documents: UploadedDocument[];
  selectedDocumentId: string;
  onSelectDocumentId: (id: string) => void;
  ollamaStatus: OllamaStatus;
  onRunComparativeEvaluation: (
    question: string,
    documentId: string,
    modelName: string
  ) => Promise<ComparativeEvaluation>;
  onEvaluationComplete: (result: ComparativeEvaluation) => void;
}

export const EvaluationBench: React.FC<EvaluationBenchProps> = ({
  documents,
  selectedDocumentId,
  onSelectDocumentId,
  ollamaStatus,
  onRunComparativeEvaluation,
  onEvaluationComplete,
}) => {
  const [question, setQuestion] = useState(
    'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?'
  );
  const [selectedModel, setSelectedModel] = useState(
    ollamaStatus.selected_model || 'llama3:latest'
  );
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [stepMessage, setStepMessage] = useState<string>('');

  const evaluationSteps = [
    'Vector Index Query: Searching ChromaDB for semantically nearest passages...',
    'Parametric Closed-Book: Generating pure LLM memory completion...',
    'RAG Synthesis: Augmenting LLM context with retrieved top-k document chunks...',
    'Citation Grounding: Enforcing strict bracketed chunk evidence citations...',
    'Atomic Claim Extraction: Decomposing generated texts into factual propositions...',
    'NLI Entailment: Verifying claims against source chunks (Supported / Unsupported / Contradicted)...',
    'Metric Aggregation: Computing factual consistency, hallucination rate, and citation precision...',
  ];

  const handleSelectSample = (sample: BenchmarkQuestionSample) => {
    setQuestion(sample.question);
    // Auto-select document if it matches
    const matchedDoc = documents.find((d) =>
      d.filename.toLowerCase().includes(sample.suggested_document_name?.toLowerCase() || '')
    );
    if (matchedDoc) {
      onSelectDocumentId(matchedDoc.id);
    }
  };

  const handleRun = async () => {
    if (!question.trim()) {
      alert('Please enter an evaluation question.');
      return;
    }
    if (!selectedDocumentId && documents.length > 0) {
      onSelectDocumentId(documents[0].id);
    }

    setIsRunning(true);
    setCurrentStep(0);
    setStepMessage(evaluationSteps[0]);

    // Live step progression simulation
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < evaluationSteps.length - 1) {
          const next = prev + 1;
          setStepMessage(evaluationSteps[next]);
          return next;
        }
        return prev;
      });
    }, 600);

    try {
      const activeDocId = selectedDocumentId || (documents[0]?.id || '');
      const result = await onRunComparativeEvaluation(question, activeDocId, selectedModel);
      clearInterval(interval);
      setCurrentStep(evaluationSteps.length);
      setStepMessage('Evaluation complete! Aggregated metrics ready.');
      setTimeout(() => {
        setIsRunning(false);
        onEvaluationComplete(result);
      }, 700);
    } catch (err: unknown) {
      clearInterval(interval);
      setIsRunning(false);
      const msg = err instanceof Error ? err.message : 'Evaluation failed';
      alert(`Evaluation error: ${msg}`);
    }
  };

  const activeDoc = documents.find((d) => d.id === selectedDocumentId) || documents[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                AI Hallucination & Grounding Evaluation Bench
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20">
                3-Paradigm Analysis
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Simultaneously executes three distinct response pipelines: Closed-Book (No Retrieval), Standard RAG (Context Augmentation), and Citation-Grounded (Evidence Anchoring). All claims are then independently audited against ground-truth document chunks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Model: <strong className="text-white">{selectedModel}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Bench Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Form */}
        <div className="lg:col-span-8 space-y-5">
          {/* Document Selector & Model */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Target Evidence Document (PDF)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 absolute left-3 top-3 text-cyan-400" />
                  <select
                    value={selectedDocumentId || activeDoc?.id || ''}
                    onChange={(e) => onSelectDocumentId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {documents.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.filename} ({doc.chunk_count} chunks, {doc.page_count} pages)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  LLM Evaluator / Model
                </label>
                <div className="relative">
                  <Cpu className="w-4 h-4 absolute left-3 top-3 text-cyan-400" />
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    {ollamaStatus.available_models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Question Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Evaluation Query / Factuality Question
                </label>
                <span className="text-[11px] text-slate-400">
                  {question.length} characters
                </span>
              </div>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a technical, factual, or quantitative question..."
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
              />
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldAlert className="w-4 h-4 text-emerald-400" />
                <span>NLI Claim Decomposition will be triggered automatically</span>
              </div>

              <button
                onClick={handleRun}
                disabled={isRunning}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all ${
                  isRunning
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {isRunning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Executing Tri-Paradigm Evaluation...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Run 3-Approach Comparative Benchmark
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Execution Progress Bar */}
          {isRunning && (
            <div className="glass-panel p-5 rounded-2xl border border-cyan-500/30 bg-slate-950/60 animate-in fade-in">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-cyan-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 animate-spin text-cyan-400" />
                  Benchmark Execution Pipeline
                </span>
                <span className="text-xs font-mono text-slate-300">
                  Step {currentStep + 1} of {evaluationSteps.length}
                </span>
              </div>

              <p className="text-xs font-mono text-slate-300 mb-3 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                &gt; {stepMessage}
              </p>

              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(((currentStep + 1) / evaluationSteps.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Tri-Paradigm Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="glass-card p-4 rounded-xl border border-rose-500/20 bg-rose-950/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-rose-400">1. Closed-Book</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-300">
                  Zero Context
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Queries the model purely on parametric training weights. Prone to plausible hallucinations, confabulated statistics, and temporal drift.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border border-amber-500/20 bg-amber-950/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-400">2. RAG Generation</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300">
                  ChromaDB Top-K
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Injects retrieved document chunks into the prompt context. Significantly improves factual grounding, though implicit ungrounded claims may linger.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border border-emerald-500/20 bg-emerald-950/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-400">3. Citation-Grounded</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300">
                  Inline Anchors
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Forces explicit bracketed source citations [Chunk X]. The bench verifies whether cited chunks strictly entail each claim proposition.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Sample Benchmark Questions Catalog */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel p-5 rounded-2xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Sample Benchmark Queries
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">CSE472 Test Suite</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Select a pre-designed benchmark query to evaluate factuality, numerical recall, and legal/scientific precision against indexed documents:
            </p>

            <div className="space-y-2.5 flex-1 overflow-y-auto">
              {sampleQuestions.map((sq) => {
                const isCurrent = question === sq.question;
                return (
                  <div
                    key={sq.id}
                    onClick={() => handleSelectSample(sq)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isCurrent
                        ? 'bg-cyan-500/15 border-cyan-500/50 shadow-sm'
                        : 'bg-slate-900/60 hover:bg-slate-850 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                        {sq.domain}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-medium text-cyan-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-200 line-clamp-2">
                      {sq.question}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                      {sq.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
