import React from 'react';
import { ModelInfo } from '../types/roulette';
import { Cpu, Shield, Database, CheckCircle2 } from 'lucide-react';

interface MachineLearningViewProps {
  models: ModelInfo[];
}

export const MachineLearningView: React.FC<MachineLearningViewProps> = ({ models }) => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Machine Learning & Hybrid Intelligence Engine</h2>
            <p className="text-xs text-slate-400">Active models and candidate experiment evaluation with walk-forward validation</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {models.map((model) => (
            <div key={model.id} className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm flex items-center gap-2">
                    {model.name}
                  </h3>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                    model.type === 'active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {model.type}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{model.description}</p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800/80">
                <div className="grid grid-cols-3 gap-2 text-center bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Method</div>
                    <div className="text-xs font-bold text-white font-mono mt-0.5 truncate">{model.method}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Brier Score</div>
                    <div className="text-xs font-bold text-emerald-400 font-mono mt-0.5">{model.brierScore.toFixed(3)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Ensemble Weight</div>
                    <div className="text-xs font-bold text-amber-400 font-mono mt-0.5">{(model.weight * 100).toFixed(1)}%</div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-500 font-mono">
                  <span>Version: {model.version}</span>
                  <span>Stability: {(model.stability * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
