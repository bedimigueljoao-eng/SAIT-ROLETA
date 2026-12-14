import { SpinRecord, RandomnessMetrics, RouletteColor } from '../types/roulette';

// Chi-Square Cumulative Distribution Function approximation for p-value
function chiSquarePValue(chi2: number, df: number): number {
  if (chi2 <= 0 || df <= 0) return 1.0;
  // Wilson-Hilferty transformation for chi-square p-value
  const z = Math.sqrt(2 * chi2) - Math.sqrt(2 * df - 1);
  return 1 - normalCDF(z);
}

function normalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  let p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  if (z > 0) p = 1 - p;
  return p;
}

export function computeRandomnessMetrics(spins: SpinRecord[]): RandomnessMetrics {
  const n = spins.length;
  if (n === 0) {
    return {
      chiSquareStat: 0,
      chiSquarePValue: 1,
      isUniform: true,
      runsStatistic: 0,
      runsPValue: 1,
      isIndependent: true,
      shannonEntropy: 0,
      maxEntropy: Math.log2(37),
      redRatio: 0.4865,
      blackRatio: 0.4865,
      greenRatio: 0.027,
      autocorrelationLag1: 0,
      currentStreak: { color: 'green', count: 0 },
    };
  }

  // 1. Chi-Square Uniformity across 37 numbers
  const counts = new Array(37).fill(0);
  let redCount = 0;
  let blackCount = 0;
  let greenCount = 0;

  for (const s of spins) {
    if (s.number >= 0 && s.number <= 36) {
      counts[s.number]++;
    }
    if (s.color === 'red') redCount++;
    else if (s.color === 'black') blackCount++;
    else greenCount++;
  }

  const expectedCount = n / 37;
  let chiSquareStat = 0;
  for (let i = 0; i <= 36; i++) {
    const diff = counts[i] - expectedCount;
    chiSquareStat += (diff * diff) / (expectedCount || 1);
  }
  const chiPVal = chiSquarePValue(chiSquareStat, 36);

  // 2. Runs test for Red/Black independence
  const rbSpins = spins.filter((s) => s.color === 'red' || s.color === 'black');
  const n_rb = rbSpins.length;
  let runs = 1;
  let n1 = redCount;
  let n2 = blackCount;

  for (let i = 1; i < n_rb; i++) {
    if (rbSpins[i].color !== rbSpins[i - 1].color) {
      runs++;
    }
  }

  let runsPVal = 1.0;
  let runsZ = 0;
  if (n1 > 0 && n2 > 0 && n_rb > 10) {
    const expectedRuns = (2 * n1 * n2) / n_rb + 1;
    const varianceRuns = (2 * n1 * n2 * (2 * n1 * n2 - n_rb)) / (n_rb * n_rb * (n_rb - 1));
    if (varianceRuns > 0) {
      runsZ = (runs - expectedRuns) / Math.sqrt(varianceRuns);
      runsPVal = 2 * (1 - normalCDF(Math.abs(runsZ)));
    }
  }

  // 3. Shannon Entropy of 37 numbers
  let shannonEntropy = 0;
  for (let i = 0; i <= 36; i++) {
    const p = counts[i] / n;
    if (p > 0) {
      shannonEntropy -= p * Math.log2(p);
    }
  }
  const maxEntropy = Math.log2(37); // ~5.209

  // 4. Autocorrelation at lag 1 (Red=1, Black=-1, Green=0)
  const numericSequence: number[] = spins.map((s) => (s.color === 'red' ? 1 : s.color === 'black' ? -1 : 0));
  let mean = numericSequence.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n - 1; i++) {
    num += (numericSequence[i] - mean) * (numericSequence[i + 1] - mean);
  }
  for (let i = 0; i < n; i++) {
    den += Math.pow(numericSequence[i] - mean, 2);
  }
  const autocorrelationLag1 = den === 0 ? 0 : num / den;

  // 5. Current streak
  let currentStreakColor: RouletteColor = spins[n - 1].color;
  let streakCount = 0;
  for (let i = n - 1; i >= 0; i--) {
    if (spins[i].color === currentStreakColor) {
      streakCount++;
    } else {
      break;
    }
  }

  return {
    chiSquareStat,
    chiSquarePValue: chiPVal,
    isUniform: chiPVal > 0.05,
    runsStatistic: runs,
    runsPValue: runsPVal,
    isIndependent: runsPVal > 0.05,
    shannonEntropy,
    maxEntropy,
    redRatio: n > 0 ? redCount / n : 0.4865,
    blackRatio: n > 0 ? blackCount / n : 0.4865,
    greenRatio: n > 0 ? greenCount / n : 0.027,
    autocorrelationLag1,
    currentStreak: { color: currentStreakColor, count: streakCount },
  };
}
