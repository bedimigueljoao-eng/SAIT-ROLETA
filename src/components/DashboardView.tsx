import React from 'react';
import { SpinRecord, PredictionRecord, RandomnessMetrics } from '../types/roulette';
import { Shield, AlertCircle, CheckCircle2, TrendingUp, Zap, BarChart2, Activity, RefreshCw } from 'lucide-react';

interface DashboardViewProps {
  spins: SpinRecord[];
  latestPrediction: PredictionRecord | null;
  randomness: RandomnessMetrics;
  predictionsHistory: PredictionRecord[];
  onQuickSpin: (num: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  spins,
  latestPrediction,
  randomness,
  predictionsHistory,
  onQuickSpin,
}) => {
  const lastSpin = spins[spins.length - 1];
  const recent10Spins = spins.slice(-10).reverse();

  // Calculate win rate of past predictions
  const evaluatedPredictions = predictionsHistory.filter(p => p.isCorrect !== undefined);
  const correctCount = evaluatedPredictions.filter(p => p.isCorrect).length;
  const winRate = evaluatedPredictions.length > 0 ? (correctCount / evaluatedPredictions.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Suggestion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Primary Suggestion Card (Red/Black & Dynamic High/Low Focus) */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Active Market Focus: <span className="text-white">{latestPrediction?.marketLabel || 'Red / Black'}</span>
              </h2>
            </div>
            {latestPrediction && (
              <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wide ${
                latestPrediction.state === 'EXPERIMENTAL_SUGGESTION'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : latestPrediction.state === 'OBSERVATION'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {latestPrediction.state.replace('_', ' ')}
              </span>
            )}
          </div>

          {latestPrediction ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800/80">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider">Suggested Outcome / Action</span>
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl font-black uppercase tracking-wider text-red-500">
                      {latestPrediction.suggestedAction}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      (Conf: {(latestPrediction.confidence * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Primary Prob.</div>
                    <div className="text-lg font-bold text-red-400 font-mono">{(latestPrediction.estimatedProbPrimary * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Secondary Prob.</div>
                    <div className="text-lg font-bold text-slate-200 font-mono">{(latestPrediction.estimatedProbSecondary * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Zero (1/37)</div>
                    <div className="text-lg font-bold text-emerald-400 font-mono">{(latestPrediction.estimatedProbZero * 100).toFixed(1)}%</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-slate-400 font-medium">AI Intelligence Engine & Statistical Justification:</div>
                <p className="text-sm text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60 leading-relaxed font-mono">
                  {latestPrediction.justification}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500">
              No predictions recorded yet. Add spins to initialize the hybrid engine.
            </div>
          )}
        </div>

        {/* Quick Stats & Live State */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Latest Table State</h3>
            <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4">
              <div>
                <span className="text-xs text-slate-400 block">Last Spin Number</span>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl text-white shadow-md ${
                    lastSpin?.color === 'red' ? 'bg-red-600' : lastSpin?.color === 'black' ? 'bg-slate-800' : 'bg-emerald-600'
                  }`}>
                    {lastSpin ? lastSpin.number : '-'}
                  </span>
                  <span className="text-xs text-slate-400 uppercase font-mono">
                    {lastSpin ? lastSpin.color : 'None'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Current Streak</span>
                <span className="text-lg font-bold font-mono text-amber-400">
                  {randomness.currentStreak.count}x {randomness.currentStreak.color.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Prediction Accuracy (Out-of-Sample)</span>
                <span className="font-mono font-bold text-emerald-400">{winRate.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-gradient-to-r from-red-600 to-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${winRate}%` }}></div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 mt-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Chi-Square Uniformity:</span>
              <span className={`font-mono font-bold ${randomness.isUniform ? 'text-emerald-400' : 'text-amber-400'}`}>
                {randomness.isUniform ? 'Fair (p > 0.05)' : 'Biased (p < 0.05)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Ticker & Quick Spin Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Recent Rotações (Chronological Ticker)</h3>
            <p className="text-xs text-slate-500">Most recent results on the right</p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Quick Simulate:</span>
            {[0, 17, 32, 5, 12, 26].map(num => (
              <button
                key={num}
                onClick={() => onQuickSpin(num)}
                className={`w-8 h-8 rounded-lg font-bold text-xs text-white shadow transition-transform active:scale-95 ${
                  num === 0 ? 'bg-emerald-600' : [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num) ? 'bg-red-600' : 'bg-slate-800'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {recent10Spins.map((spin, idx) => (
            <div
              key={spin.id || idx}
              className={`flex-shrink-0 w-12 h-14 rounded-xl flex flex-col items-center justify-center font-bold text-white shadow-md border ${
                spin.color === 'red'
                  ? 'bg-red-600/90 border-red-500/50'
                  : spin.color === 'black'
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-emerald-600 border-emerald-500/50'
              }`}
            >
              <span className="text-base font-mono">{spin.number}</span>
              <span className="text-[9px] uppercase tracking-tighter opacity-80">{spin.color}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
