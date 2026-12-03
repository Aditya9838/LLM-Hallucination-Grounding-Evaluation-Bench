import React, { useState, useEffect } from 'react';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ErrorBanner } from './components/common/ErrorBanner';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { DocumentManager } from './components/documents/DocumentManager';
import { EvaluationBench } from './components/bench/EvaluationBench';
import { ModelComparisonView } from './components/comparison/ModelComparisonView';
import { ClaimInspector } from './components/claims/ClaimInspector';
import { AnalyticsReports } from './components/analytics/AnalyticsReports';
import { SettingsModal } from './components/settings/SettingsModal';
import { api } from './services/api';
import {
  UploadedDocument,
  ComparativeEvaluation,
  EvaluationResult,
  BenchmarkStats,
  OllamaStatus
} from './types';
import {
  mockDocuments,
  sampleComparativeEvaluations,
  mockBenchmarkStats,
  mockOllamaStatus
} from './services/mockData';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [documents, setDocuments] = useState<UploadedDocument[]>(mockDocuments);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>(
    mockDocuments[0]?.id || ''
  );
  const [evaluations, setEvaluations] = useState<ComparativeEvaluation[]>(
    sampleComparativeEvaluations
  );
  const [selectedEvaluation, setSelectedEvaluation] = useState<ComparativeEvaluation | null>(
    sampleComparativeEvaluations[0] || null
  );
  const [stats, setStats] = useState<BenchmarkStats>(mockBenchmarkStats);
  const [ollamaStatus, setOllamaStatus] = useState<OllamaStatus>(mockOllamaStatus);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initial load
  useEffect(() => {
    const initData = async () => {
      try {
        const [docsData, evalsData, statsData, ollamaData] = await Promise.all([
          api.getDocuments(),
          api.getEvaluations(),
          api.getBenchmarkStats(),
          api.getOllamaStatus(),
        ]);
        if (docsData && docsData.length > 0) setDocuments(docsData);
        if (evalsData && evalsData.length > 0) {
          setEvaluations(evalsData);
          setSelectedEvaluation(evalsData[0]);
        }
        if (statsData) setStats(statsData);
        if (ollamaData) setOllamaStatus(ollamaData);
      } catch (err) {
        console.error('Initialization error, fallback to mock state:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initData();
  }, []);

  // Handlers
  const handleUploadDocument = async (file: File) => {
    const newDoc = await api.uploadDocument(file);
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocumentId(newDoc.id);
    const updatedStats = await api.getBenchmarkStats();
    setStats(updatedStats);
  };

  const handleDeleteDocument = async (id: string) => {
    await api.deleteDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocumentId === id) {
      const remaining = documents.filter((d) => d.id !== id);
      setSelectedDocumentId(remaining[0]?.id || '');
    }
    const updatedStats = await api.getBenchmarkStats();
    setStats(updatedStats);
  };

  const handleSelectForBench = (doc: UploadedDocument) => {
    setSelectedDocumentId(doc.id);
    setActiveTab('bench');
  };

  const handleRunComparativeEvaluation = async (
    question: string,
    documentId: string,
    modelName: string
  ) => {
    const result = await api.runComparativeEvaluation(question, documentId, modelName);
    setEvaluations((prev) => [result, ...prev]);
    setSelectedEvaluation(result);
    const updatedStats = await api.getBenchmarkStats();
    setStats(updatedStats);
    return result;
  };

  const handleEvaluationComplete = (result: ComparativeEvaluation) => {
    setSelectedEvaluation(result);
    setActiveTab('comparison');
  };

  const handleInspectClaimsFromComparison = (evalResult: EvaluationResult) => {
    setActiveTab('claims');
  };

  const handleRefreshOllama = async () => {
    const status = await api.getOllamaStatus();
    setOllamaStatus(status);
  };

  const handleUpdateSettings = (newSettings: {
    ollamaUrl: string;
    selectedModel: string;
    chunkSize: number;
    chunkOverlap: number;
  }) => {
    setOllamaStatus((prev) => ({
      ...prev,
      base_url: newSettings.ollamaUrl,
      selected_model: newSettings.selectedModel,
    }));
  };

  return (
    <div className="flex min-h-screen bg-[#0b0f19] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-white">
      {/* Fixed Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'settings') {
            setIsSettingsOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        documentCount={documents.length}
        evaluationsCount={evaluations.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Sticky Header */}
        <Header
          ollamaStatus={ollamaStatus}
          stats={stats}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onStartEvaluation={() => setActiveTab('bench')}
        />

        {/* Content Container */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Status Alert for Ollama */}
          <ErrorBanner
            ollamaStatus={ollamaStatus}
            onRefresh={handleRefreshOllama}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {/* Module Views */}
          {activeTab === 'dashboard' && (
            <DashboardOverview
              stats={stats}
              recentEvaluations={evaluations}
              documents={documents}
              onNavigateToBench={() => setActiveTab('bench')}
              onNavigateToDocuments={() => setActiveTab('documents')}
              onSelectEvaluation={(evalItem) => {
                setSelectedEvaluation(evalItem);
                setActiveTab('comparison');
              }}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentManager
              documents={documents}
              onUploadDocument={handleUploadDocument}
              onDeleteDocument={handleDeleteDocument}
              onSelectForBench={handleSelectForBench}
            />
          )}

          {activeTab === 'bench' && (
            <EvaluationBench
              documents={documents}
              selectedDocumentId={selectedDocumentId}
              onSelectDocumentId={setSelectedDocumentId}
              ollamaStatus={ollamaStatus}
              onRunComparativeEvaluation={handleRunComparativeEvaluation}
              onEvaluationComplete={handleEvaluationComplete}
            />
          )}

          {activeTab === 'comparison' && (
            <ModelComparisonView
              evaluation={selectedEvaluation}
              onInspectClaims={handleInspectClaimsFromComparison}
            />
          )}

          {activeTab === 'claims' && (
            <ClaimInspector evaluation={selectedEvaluation} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsReports stats={stats} evaluations={evaluations} />
          )}
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        ollamaStatus={ollamaStatus}
        onRefreshOllama={handleRefreshOllama}
        onUpdateSettings={handleUpdateSettings}
      />
    </div>
  );
};

export default App;
