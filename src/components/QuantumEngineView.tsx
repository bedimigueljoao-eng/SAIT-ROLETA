import React, { useState } from 'react';
import { Zap, RefreshCw, CheckCircle2, Sliders } from 'lucide-react';
import { QuantumOptimizationResult } from '../types/roulette';

interface QuantumEngineViewProps {
  onRunOptimization: () => void;
  optimizationResult: QuantumOptimizationResult;
}

export const QuantumEngineView: React.FC<QuantumEngineViewProps> = ({ onRunOptimization, optimizationResult }) => {
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleStart = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      onRunOptimization();
      setIsOptimizing(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">Quantum-Inspired Intelligence Engine</h2>
              <p className="text-xs text-slate-400">Simulated annealing & quantum-inspired probabilistic combinatorial optimization for ensemble weights</p>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={isOptimizing}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center space-x-2 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
            <span>{isOptimizing ? 'Optimizing Weights...' : 'Run Quantum Annealing'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Optimization Status</div>
            <div className="text-xl font-bold font-mono text-emerald-400 uppercase">
              {optimizationResult.status}
            </div>
            <p className="text-[11px] text-slate-500">Global minimum convergence via thermal cooling schedule.</p>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Best Loss / Energy</div>
            <div className="text-xl font-bold font-mono text-white">
              {optimizationResult.bestEnergy.toFixed(4)}
            </div>
            <p className="text-[11px] text-slate-500">Walk-forward Brier score minimization objective.</p>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Generations / Iterations</div>
            <div className="text-xl font-bold font-mono text-white">
              {optimizationResult.generationsCount}
            </div>
            <p className="text-[11px] text-slate-500">Exploration of weight combinations.</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Optimized Weights Distribution</h3>
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
            {Object.entries(optimizationResult.bestWeights).map(([modelId, weight]) => (
              <div key={modelId} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white font-mono uppercase">{modelId}</span>
                  <span className="text-emerald-400 font-mono font-bold">{(weight * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${weight * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
