export type RouletteColor = 'red' | 'black' | 'green';

export interface SpinRecord {
  id: string;
  number: number;
  color: RouletteColor;
  timestamp: number;
  dozen: 1 | 2 | 3 | 0;
  column: 1 | 2 | 3 | 0;
  parity: 'even' | 'odd' | 'zero';
  range: 'low' | 'high' | 'zero';
  sector: 'voisins' | 'tiers' | 'orphelins' | 'zero';
}

export type SuggestionState = 'NO_BET' | 'OBSERVATION' | 'EXPERIMENTAL_SUGGESTION';

export interface PredictionRecord {
  id: string;
  spinIndex: number;
  timestamp: number;
  market: 'red_black' | 'high_low' | 'parity';
  marketLabel: string;
  suggestedAction: string;
  estimatedProbPrimary: number;
  estimatedProbSecondary: number;
  estimatedProbZero: number;
  estimatedProbRed: number;
  estimatedProbBlack: number;
  confidence: number;
  uncertainty: number;
  state: SuggestionState;
  modelsUsed: string[];
  ensembleWeights: Record<string, number>;
  justification: string;
  actualNumber?: number;
  actualColor?: RouletteColor;
  isCorrect?: boolean;
  brierScore?: number;
  logLoss?: number;
}

export interface ModelInfo {
  id: string;
  name: string;
  type: 'active' | 'candidate';
  method: string;
  version: string;
  accuracy: number;
  brierScore: number;
  logLoss: number;
  weight: number;
  stability: number;
  predictionsCount: number;
  winsCount: number;
  description: string;
}

export interface RandomnessMetrics {
  chiSquareStat: number;
  chiSquarePValue: number;
  isUniform: boolean;
  runsStatistic: number;
  runsPValue: number;
  isIndependent: boolean;
  shannonEntropy: number; // max ~ 5.209 for 37 items
  maxEntropy: number;
  redRatio: number;
  blackRatio: number;
  greenRatio: number;
  autocorrelationLag1: number;
  currentStreak: { color: RouletteColor; count: number };
}

export interface QuantumOptimizationResult {
  iteration: number;
  bestEnergy: number; // Loss or negative accuracy
  bestWeights: Record<string, number>;
  temperature: number;
  status: 'converged' | 'optimizing' | 'idle';
  generationsCount: number;
}
