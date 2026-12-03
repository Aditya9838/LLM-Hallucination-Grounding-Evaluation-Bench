import React from 'react';
import {
  LayoutDashboard,
  FileBox,
  Cpu,
  Columns3,
  CheckCheck,
  BarChart3,
  Settings,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'documents'
  | 'bench'
  | 'comparison'
  | 'claims'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  documentCount: number;
  evaluationsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  documentCount,
  evaluationsCount,
}) => {
  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'documents', label: 'Documents', icon: FileBox, badge: documentCount },
    { id: 'bench', label: 'Evaluation Bench', icon: Cpu },
    { id: 'comparison', label: 'Model Comparison', icon: Columns3 },
    { id: 'claims', label: 'Claim Inspector', icon: CheckCheck },
    { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3, badge: evaluationsCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 flex flex-col shrink-0 h-screen sticky top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <span className="text-sm font-bold text-white tracking-wide block">EVAL-BENCH</span>
          <span className="text-[11px] text-slate-400 font-mono">Factuality & NLI Engine</span>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          Evaluation Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-slate-800 text-slate-400 group-hover:text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Benchmark Approaches Reference Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 m-3 rounded-2xl border">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
          3 Answering Paradigms
        </span>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              1. Closed-Book
            </span>
            <span className="text-[10px] font-mono text-slate-400">No context</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              2. RAG
            </span>
            <span className="text-[10px] font-mono text-slate-400">ChromaDB Top-K</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              3. Grounded
            </span>
            <span className="text-[10px] font-mono text-slate-400">Inline Cites</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
