import React from 'react';
import { Shield, Cpu, Activity, Database, BarChart3, Settings, PlayCircle, Zap, RefreshCw } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  spinsCount: number;
  engineState: 'ACTIVE' | 'OPTIMIZING' | 'CALIBRATING';
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, spinsCount, engineState }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'table', label: 'Live Table & Input', icon: PlayCircle },
    { id: 'audit', label: 'Audit & Profit Strategy', icon: Shield },
    { id: 'intelligence', label: 'Randomness Engine', icon: Activity },
    { id: 'ml', label: 'Machine Learning', icon: Cpu },
    { id: 'quantum', label: 'Quantum-Inspired', icon: Zap },
    { id: 'tracker', label: 'Prediction Tracker', icon: Shield },
    { id: 'models', label: 'Model Performance', icon: Database },
    { id: 'settings', label: 'Settings & Data', icon: Settings },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-slate-900 to-emerald-600 p-0.5 flex items-center justify-center shadow-lg shadow-red-900/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="text-red-500 font-bold text-lg tracking-wider">Ω</span>
              </div>
            </div>
            <div>
              <h1 className="text-white font-black tracking-wider text-lg flex items-center gap-2">
                ROULETTE AI <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-mono border border-red-500/30">PRO v2.4</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">Quantum-Inspired Hybrid Intelligence & Machine Learning</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400">Spins:</span>
              <span className="text-emerald-400 font-bold font-mono">{spinsCount}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Engine:</span>
              <span className={`font-mono px-1.5 py-0.5 rounded text-[10px] ${
                engineState === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {engineState}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
