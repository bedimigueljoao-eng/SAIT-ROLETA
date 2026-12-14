import React, { useState } from 'react';
import { PredictionRecord } from '../types/roulette';
import { Shield, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface PredictionTrackerViewProps {
  predictions: PredictionRecord[];
}

export const PredictionTrackerView: React.FC<PredictionTrackerViewProps> = ({ predictions }) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect'>('all');

  const filteredPredictions = predictions.slice().reverse().filter(p => {
    if (filter === 'correct') return p.isCorrect === true;
    if (filter === 'incorrect') return p.isCorrect === false;
    return true;
  });

  const evaluated = predictions.filter(p => p.isCorrect !== undefined);
  const correctCount = evaluated.filter(p => p.isCorrect).length;
  const winRate = evaluated.length > 0 ? (correctCount / evaluated.length) * 100 : 0;
  const avgBrier = evaluated.length > 0 ? evaluated.reduce((acc, p) => acc + (p.brierScore || 0), 0) / evaluated.length : 0;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">Prediction Tracker & Out-of-Sample Log</h2>
              <p className="text-xs text-slate-400">Every prediction is locked prior to outcome evaluation with strict calibration metrics</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            {(['all', 'correct', 'incorrect'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === f ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 uppercase">Evaluated Predictions</span>
            <div className="text-xl font-bold font-mono text-white mt-1">{evaluated.length}</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 uppercase">Out-of-Sample Win Rate</span>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{winRate.toFixed(1)}%</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 uppercase">Mean Brier Score (Loss)</span>
            <div className="text-xl font-bold font-mono text-amber-400 mt-1">{avgBrier.toFixed(4)}</div>
          </div>
        </div>

        {/* Predictions Table */}
        <div className="overflow-x-auto max-h-[500px] scrollbar-thin">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-500 uppercase font-mono">
                <th className="py-3 px-4">Spin #</th>
                <th className="py-3 px-4">Market / Action</th>
                <th className="py-3 px-4">Estimated Prob.</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">Actual Result</th>
                <th className="py-3 px-4 text-right">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
              {filteredPredictions.map((pred) => (
                <tr key={pred.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 text-slate-400">#{pred.spinIndex}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{pred.marketLabel}</div>
                    <div className="text-red-400">{pred.suggestedAction}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-emerald-400">{(pred.estimatedProbPrimary * 100).toFixed(1)}%</span> / <span className="text-slate-400">{(pred.estimatedProbSecondary * 100).toFixed(1)}%</span>
                  </td>
                  <td className="py-3 px-4 text-amber-400">{(pred.confidence * 100).toFixed(1)}%</td>
                  <td className="py-3 px-4">
                    {pred.actualNumber !== undefined ? (
                      <span className="inline-flex items-center space-x-1.5">
                        <span className={`w-5 h-5 rounded flex items-center justify-center font-bold text-white text-[10px] ${
                          pred.actualColor === 'red' ? 'bg-red-600' : pred.actualColor === 'black' ? 'bg-slate-800' : 'bg-emerald-600'
                        }`}>
                          {pred.actualNumber}
                        </span>
                        <span className="uppercase text-slate-300">({pred.actualColor})</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">Pending</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {pred.isCorrect === true ? (
                      <span className="inline-flex items-center space-x-1 text-emerald-400 font-bold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>WIN</span>
                      </span>
                    ) : pred.isCorrect === false ? (
                      <span className="inline-flex items-center space-x-1 text-red-400 font-bold">
                        <XCircle className="w-4 h-4" />
                        <span>LOSS</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">OPEN</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
