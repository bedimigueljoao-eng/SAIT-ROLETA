import React from 'react';
import { ModelInfo } from '../types/roulette';
import { Database, CheckCircle2, Sliders, Shield } from 'lucide-react';

interface ModelPerformanceViewProps {
  models: ModelInfo[];
}

export const ModelPerformanceView: React.FC<ModelPerformanceViewProps> = ({ models }) => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Model Validation & Performance Engine</h2>
            <p className="text-xs text-slate-400">Continuous walk-forward validation criteria for active model promotion and retirement</p>
          </div>
        </div>

        <div className="space-y-4">
          {models.map(m => (
            <div key={m.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-white font-bold text-sm">{m.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    m.type === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {m.type}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{m.description}</p>
              </div>

              <div className="flex items-center space-x-6 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Brier Score</span>
                  <span className="text-white font-bold">{m.brierScore.toFixed(3)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Log Loss</span>
                  <span className="text-amber-400 font-bold">{m.logLoss.toFixed(3)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Stability</span>
                  <span className="text-emerald-400 font-bold">{(m.stability * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
