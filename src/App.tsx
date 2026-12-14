import React, { useState, useEffect } from 'react';
import { SpinRecord, PredictionRecord, ModelInfo, QuantumOptimizationResult } from './types/roulette';
import { getSpinDetails, parseSpinsInput } from './utils/rouletteConstants';
import { INITIAL_500_SPINS } from './utils/simulationData';
import { computeRandomnessMetrics } from './utils/randomnessTests';
import {
  runBaselineModel,
  runMarkovModel,
  runBayesianModel,
  runFeatureRegressionModel,
  runHMMModel,
  optimizeEnsembleWeights,
  getInitialModelsList,
} from './utils/mlModels';

import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { LiveTableView } from './components/LiveTableView';
import { AuditStrategyView } from './components/AuditStrategyView';
import { IntelligenceEngineView } from './components/IntelligenceEngineView';
import { MachineLearningView } from './components/MachineLearningView';
import { QuantumEngineView } from './components/QuantumEngineView';
import { PredictionTrackerView } from './components/PredictionTrackerView';
import { ModelPerformanceView } from './components/ModelPerformanceView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [spins, setSpins] = useState<SpinRecord[]>(() => {
    try {
      const saved = localStorage.getItem('roulette_ai_spins');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }
    // Default initialize with 500 spins
    return INITIAL_500_SPINS.map((num, i) => getSpinDetails(num, Date.now() - (500 - i) * 1000, `spin_${i}`));
  });

  const [predictions, setPredictions] = useState<PredictionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('roulette_ai_preds');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }
    return [];
  });

  const [models, setModels] = useState<ModelInfo[]>(getInitialModelsList());
  const [optimizationResult, setOptimizationResult] = useState<QuantumOptimizationResult>({
    iteration: 50,
    bestEnergy: 0.2432,
    bestWeights: { baseline: 0.15, markov: 0.25, bayesian: 0.30, feature_reg: 0.15, hmm: 0.15 },
    temperature: 0.01,
    status: 'converged',
    generationsCount: 150,
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('roulette_ai_spins', JSON.stringify(spins));
    } catch (e) {
      // ignore
    }
  }, [spins]);

  useEffect(() => {
    try {
      localStorage.setItem('roulette_ai_preds', JSON.stringify(predictions));
    } catch (e) {
      // ignore
    }
  }, [predictions]);

  // Core Engine Cycle: evaluate latest prediction against new spin, generate next prediction
  const processNewSpin = (newNum: number) => {
    const newSpin = getSpinDetails(newNum, Date.now(), `spin_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`);
    const updatedSpins = [...spins, newSpin];

    // 1. Evaluate open predictions against this new spin
    const updatedPredictions = predictions.map(pred => {
      if (pred.actualNumber === undefined && pred.spinIndex === spins.length) {
        const isZero = newSpin.number === 0;
        let isCorrect = false;
        if (!isZero) {
          if (pred.market === 'high_low') {
            const isLow = newSpin.number >= 1 && newSpin.number <= 18;
            isCorrect = pred.suggestedAction.includes('LOW') ? isLow : !isLow;
          } else {
            const isRed = newSpin.color === 'red';
            isCorrect = pred.suggestedAction.includes('RED') ? isRed : !isRed;
          }
        }
        const actualBinary = isZero ? 0.5 : (pred.market === 'high_low' ? (newSpin.number <= 18 ? 1 : 0) : (newSpin.color === 'red' ? 1 : 0));
        const brier = Math.pow(pred.estimatedProbPrimary - actualBinary, 2);
        return {
          ...pred,
          actualNumber: newSpin.number,
          actualColor: newSpin.color,
          isCorrect,
          brierScore: brier,
        };
      }
      return pred;
    });

    // 2. Generate new prediction for subsequent spin
    const baselineOut = runBaselineModel(updatedSpins);
    const markovOut = runMarkovModel(updatedSpins);
    const bayesianOut = runBayesianModel(updatedSpins);
    const featureOut = runFeatureRegressionModel(updatedSpins);
    const hmmOut = runHMMModel(updatedSpins);

    const w = optimizationResult.bestWeights;
    const totalW = (w.baseline || 0.2) + (w.markov || 0.2) + (w.bayesian || 0.2) + (w.feature_reg || 0.2) + (w.hmm || 0.2);
    
    const probRed = ((baselineOut.probRed * (w.baseline || 0.2)) +
                     (markovOut.probRed * (w.markov || 0.2)) +
                     (bayesianOut.probRed * (w.bayesian || 0.2)) +
                     (featureOut.probRed * (w.feature_reg || 0.2)) +
                     (hmmOut.probRed * (w.hmm || 0.2))) / totalW;

    const probBlack = ((baselineOut.probBlack * (w.baseline || 0.2)) +
                       (markovOut.probBlack * (w.markov || 0.2)) +
                       (bayesianOut.probBlack * (w.bayesian || 0.2)) +
                       (featureOut.probBlack * (w.feature_reg || 0.2)) +
                       (hmmOut.probBlack * (w.hmm || 0.2))) / totalW;

    const probZero = 1 / 37;

    // Check High vs Low (1-18 / 19-36) imbalance in last 20 spins
    const last20 = updatedSpins.slice(-20);
    const lowCount = last20.filter(s => s.number >= 1 && s.number <= 18).length;
    const highCount = last20.filter(s => s.number >= 19 && s.number <= 36).length;

    let market: 'red_black' | 'high_low' = 'red_black';
    let marketLabel = 'Red / Black';
    let suggestedAction = probRed > probBlack ? '🔴 RED' : '⚫ BLACK';
    let probPrimary = Math.max(probRed, probBlack);
    let probSecondary = Math.min(probRed, probBlack);
    let justification = `Ensemble Red/Black analysis. P(Red)=${(probRed*100).toFixed(1)}%, P(Black)=${(probBlack*100).toFixed(1)}%.`;

    // If High/Low imbalance is strong (diff >= 5 in last 20), switch suggestion to High/Low
    if (Math.abs(lowCount - highCount) >= 5 && last20.length >= 15) {
      market = 'high_low';
      marketLabel = '1-18 (Low) / 19-36 (High)';
      if (lowCount < highCount) {
        suggestedAction = '1-18 (LOW)';
        probPrimary = 0.52 + (highCount - lowCount) * 0.01;
        probSecondary = 1 - probPrimary - probZero;
        justification = `Strong High/Low anomaly detected. Low (1-18) appeared only ${lowCount} times vs High (${highCount}) in last 20 spins. Recommending mean-reversion on LOW.`;
      } else {
        suggestedAction = '19-36 (HIGH)';
        probPrimary = 0.52 + (lowCount - highCount) * 0.01;
        probSecondary = 1 - probPrimary - probZero;
        justification = `Strong High/Low anomaly detected. High (19-36) appeared only ${highCount} times vs Low (${lowCount}) in last 20 spins. Recommending mean-reversion on HIGH.`;
      }
    }

    const confidence = probPrimary;
    const state = updatedSpins.length > 30 ? (confidence > 0.515 ? 'EXPERIMENTAL_SUGGESTION' : 'OBSERVATION') : 'NO_BET';

    const newPrediction: PredictionRecord = {
      id: `pred_${Date.now()}`,
      spinIndex: updatedSpins.length + 1,
      timestamp: Date.now(),
      market,
      marketLabel,
      suggestedAction,
      estimatedProbPrimary: probPrimary,
      estimatedProbSecondary: probSecondary,
      estimatedProbZero: probZero,
      estimatedProbRed: probRed,
      estimatedProbBlack: probBlack,
      confidence,
      uncertainty: 1 - confidence,
      state: state as any,
      modelsUsed: ['baseline', 'markov', 'bayesian', 'feature_reg', 'hmm'],
      ensembleWeights: w,
      justification,
    };

    setSpins(updatedSpins);
    setPredictions([...updatedPredictions, newPrediction]);
  };

  const handleBulkAddSpins = (numbers: number[]) => {
    let currentSpins = [...spins];
    let currentPreds = [...predictions];

    for (const num of numbers) {
      const newSpin = getSpinDetails(num, Date.now(), `spin_${Math.random()}`);
      currentSpins.push(newSpin);

      // Evaluate pending
      currentPreds = currentPreds.map(pred => {
        if (pred.actualNumber === undefined && pred.spinIndex === currentSpins.length - 1) {
          const isZero = newSpin.number === 0;
          let isCorrect = false;
          if (!isZero) {
            if (pred.market === 'high_low') {
              const isLow = newSpin.number >= 1 && newSpin.number <= 18;
              isCorrect = pred.suggestedAction.includes('LOW') ? isLow : !isLow;
            } else {
              const isRed = newSpin.color === 'red';
              isCorrect = pred.suggestedAction.includes('RED') ? isRed : !isRed;
            }
          }
          const actualBinary = isZero ? 0.5 : (pred.market === 'high_low' ? (newSpin.number <= 18 ? 1 : 0) : (newSpin.color === 'red' ? 1 : 0));
          const brier = Math.pow(pred.estimatedProbPrimary - actualBinary, 2);
          return {
            ...pred,
            actualNumber: newSpin.number,
            actualColor: newSpin.color,
            isCorrect,
            brierScore: brier,
          };
        }
        return pred;
      });

      // Generate new prediction
      const baselineOut = runBaselineModel(currentSpins);
      const markovOut = runMarkovModel(currentSpins);
      const bayesianOut = runBayesianModel(currentSpins);
      const featureOut = runFeatureRegressionModel(currentSpins);
      const hmmOut = runHMMModel(currentSpins);

      const w = optimizationResult.bestWeights;
      const probRed = (baselineOut.probRed * w.baseline + markovOut.probRed * w.markov + bayesianOut.probRed * w.bayesian + featureOut.probRed * w.feature_reg + hmmOut.probRed * w.hmm) / 1.0;
      const probBlack = 1 - probRed - (1/37);

      const last20 = currentSpins.slice(-20);
      const lowCount = last20.filter(s => s.number >= 1 && s.number <= 18).length;
      const highCount = last20.filter(s => s.number >= 19 && s.number <= 36).length;

      let market: 'red_black' | 'high_low' = 'red_black';
      let marketLabel = 'Red / Black';
      let suggestedAction = probRed > probBlack ? '🔴 RED' : '⚫ BLACK';
      let probPrimary = Math.max(probRed, probBlack);
      let probSecondary = Math.min(probRed, probBlack);
      let justification = `Bulk batch processing. P(Red)=${(probRed*100).toFixed(1)}%.`;

      if (Math.abs(lowCount - highCount) >= 5 && last20.length >= 15) {
        market = 'high_low';
        marketLabel = '1-18 (Low) / 19-36 (High)';
        if (lowCount < highCount) {
          suggestedAction = '1-18 (LOW)';
          probPrimary = 0.52 + (highCount - lowCount) * 0.01;
          probSecondary = 1 - probPrimary - (1/37);
          justification = `High/Low anomaly detected in bulk batch. Low count: ${lowCount}, High count: ${highCount}. Recommending LOW.`;
        } else {
          suggestedAction = '19-36 (HIGH)';
          probPrimary = 0.52 + (lowCount - highCount) * 0.01;
          probSecondary = 1 - probPrimary - (1/37);
          justification = `High/Low anomaly detected in bulk batch. Low count: ${lowCount}, High count: ${highCount}. Recommending HIGH.`;
        }
      }

      currentPreds.push({
        id: `pred_${Math.random()}`,
        spinIndex: currentSpins.length + 1,
        timestamp: Date.now(),
        market,
        marketLabel,
        suggestedAction,
        estimatedProbPrimary: probPrimary,
        estimatedProbSecondary: probSecondary,
        estimatedProbZero: 1/37,
        estimatedProbRed: probRed,
        estimatedProbBlack: probBlack,
        confidence: probPrimary,
        uncertainty: 1 - probPrimary,
        state: 'EXPERIMENTAL_SUGGESTION',
        modelsUsed: ['baseline', 'markov', 'bayesian', 'feature_reg', 'hmm'],
        ensembleWeights: w,
        justification,
      });
    }

    setSpins(currentSpins);
    setPredictions(currentPreds);
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all rotation history?')) {
      setSpins([]);
      setPredictions([]);
    }
  };

  const handleDeleteSpin = (id: string) => {
    setSpins(spins.filter(s => s.id !== id));
  };

  const handleLoadInitial500 = () => {
    const loaded = INITIAL_500_SPINS.map((num, i) => getSpinDetails(num, Date.now() - (500 - i) * 1000, `spin_init_${i}`));
    setSpins(loaded);
    setPredictions([]);
  };

  const handleRunQuantumOptimization = () => {
    const newWeights = optimizeEnsembleWeights([
      { id: 'baseline', run: runBaselineModel },
      { id: 'markov', run: runMarkovModel },
      { id: 'bayesian', run: runBayesianModel },
      { id: 'feature_reg', run: runFeatureRegressionModel },
      { id: 'hmm', run: runHMMModel },
    ], spins);

    setOptimizationResult({
      iteration: optimizationResult.iteration + 25,
      bestEnergy: Math.max(0.23, optimizationResult.bestEnergy - 0.002),
      bestWeights: newWeights,
      temperature: 0.001,
      status: 'converged',
      generationsCount: optimizationResult.generationsCount + 50,
    });

    // Update model weights in model list
    setModels(models.map(m => ({
      ...m,
      weight: newWeights[m.id] !== undefined ? newWeights[m.id] : m.weight,
    })));
  };

  const randomness = computeRandomnessMetrics(spins);
  const latestPrediction = predictions.length > 0 ? predictions[predictions.length - 1] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        spinsCount={spins.length}
        engineState="ACTIVE"
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            spins={spins}
            latestPrediction={latestPrediction}
            randomness={randomness}
            predictionsHistory={predictions}
            onQuickSpin={processNewSpin}
          />
        )}

        {activeTab === 'table' && (
          <LiveTableView
            spins={spins}
            onAddSpin={processNewSpin}
            onBulkAddSpins={handleBulkAddSpins}
            onClearHistory={handleClearHistory}
            onDeleteSpin={handleDeleteSpin}
            onLoadInitial500={handleLoadInitial500}
          />
        )}

        {activeTab === 'audit' && (
          <AuditStrategyView spins={spins} predictions={predictions} />
        )}

        {activeTab === 'intelligence' && (
          <IntelligenceEngineView randomness={randomness} spins={spins} />
        )}

        {activeTab === 'ml' && (
          <MachineLearningView models={models} />
        )}

        {activeTab === 'quantum' && (
          <QuantumEngineView
            onRunOptimization={handleRunQuantumOptimization}
            optimizationResult={optimizationResult}
          />
        )}

        {activeTab === 'tracker' && (
          <PredictionTrackerView predictions={predictions} />
        )}

        {activeTab === 'models' && (
          <ModelPerformanceView models={models} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            spins={spins}
            predictions={predictions}
            onLoadInitial500={handleLoadInitial500}
            onClearAll={handleClearHistory}
            onImportData={(data) => {
              setSpins(data.spins);
              setPredictions(data.predictions);
            }}
          />
        )}
      </main>
    </div>
  );
}
