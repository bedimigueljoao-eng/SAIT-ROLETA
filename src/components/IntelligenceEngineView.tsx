import React from 'react';
import { RandomnessMetrics, SpinRecord } from '../types/roulette';
import { Activity, Shield, CheckCircle2, AlertTriangle, BarChart3 } from 'lucide-react';

interface IntelligenceEngineViewProps {
  randomness: RandomnessMetrics;
  spins: SpinRecord[];
}

export const IntelligenceEngineView: React.FC<IntelligenceEngineViewProps> = ({ randomness, spins }) => {
  const redSpinsCount = spins.filter(s => s.color === 'red').length;
  const blackSpinsCount = spins.filter(s => s.color === 'black').length;
  const greenSpinsCount = spins.filter(s => s.color === 'green').length;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Randomness Detection Engine</h2>
            <p className="text-xs text-slate-400">Statistical hypothesis testing and entropy analysis on historical roulette rotations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Chi-Square Test */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Chi-Square Uniformity</div>
            <div className="text-xl font-bold font-mono text-white">
              {randomness.chiSquareStat.toFixed(2)}
            </div>
            <div className="flex items-center space-x-1.5 text-xs">
              {randomness.isUniform ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Fair (p = {randomness.chiSquarePValue.toFixed(3)})</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-400 font-medium">Bias (p = {randomness.chiSquarePValue.toFixed(3)})</span>
                </>
              )}
            </div>
          </div>

          {/* Runs Test */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Runs Test (Independence)</div>
            <div className="text-xl font-bold font-mono text-white">
              {randomness.runsStatistic} runs
            </div>
            <div className="flex items-center space-x-1.5 text-xs">
              {randomness.isIndependent ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Independent (p = {randomness.runsPValue.toFixed(3)})</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-400 font-medium">Dependent (p = {randomness.runsPValue.toFixed(3)})</span>
                </>
              )}
            </div>
          </div>

          {/* Shannon Entropy */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Shannon Entropy</div>
            <div className="text-xl font-bold font-mono text-white">
              {randomness.shannonEntropy.toFixed(3)} <span className="text-xs text-slate-500">/ {randomness.maxEntropy.toFixed(3)}</span>
            </div>
            <p className="text-[11px] text-slate-400">High dispersion indicates near-random distribution.</p>
          </div>

          {/* Autocorrelation */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 uppercase font-medium">Autocorrelation (Lag 1)</div>
            <div className="text-xl font-bold font-mono text-white">
              {randomness.autocorrelationLag1.toFixed(4)}
            </div>
            <p className="text-[11px] text-slate-400">Measures sequential serial correlation.</p>
          </div>
        </div>

        {/* Color Ratios Breakdown */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Color Distribution vs Theoretical Baseline</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-red-400 font-bold uppercase">Red (18/37)</span>
                <span className="font-mono text-white">{(randomness.redRatio * 100).toFixed(2)}% ({redSpinsCount})</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                <div className="bg-red-600 h-full rounded-full" style={{ width: `${randomness.redRatio * 100}%` }}></div>
              </div>
              <div className="text-[10px] text-slate-500">Expected: 48.65%</div>
            </div>

            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-bold uppercase">Black (18/37)</span>
                <span className="font-mono text-white">{(randomness.blackRatio * 100).toFixed(2)}% ({blackSpinsCount})</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                <div className="bg-slate-700 h-full rounded-full" style={{ width: `${randomness.blackRatio * 100}%` }}></div>
              </div>
              <div className="text-[10px] text-slate-500">Expected: 48.65%</div>
            </div>

            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-emerald-400 font-bold uppercase">Zero (1/37)</span>
                <span className="font-mono text-white">{(randomness.greenRatio * 100).toFixed(2)}% ({greenSpinsCount})</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${randomness.greenRatio * 100}%` }}></div>
              </div>
              <div className="text-[10px] text-slate-500">Expected: 2.70%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
