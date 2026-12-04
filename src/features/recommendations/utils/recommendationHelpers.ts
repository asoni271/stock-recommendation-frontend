export const MIN_TOP_N = 1;
export const MAX_TOP_N = 50;
export const DEFAULT_TOP_N = 5;

export const clampTopN = (value: number): number => {
  if (!Number.isFinite(value)) {
    return DEFAULT_TOP_N;
  }
  return Math.min(MAX_TOP_N, Math.max(MIN_TOP_N, Math.trunc(value)));
};

export const computeScoreBarPercent = (
  score: number,
  maxScore: number,
): number => {
  if (!Number.isFinite(score) || score <= 0) {
    return 0;
  }
  const denominator = maxScore > 1 ? maxScore : 1;
  const pct = (score / denominator) * 100;
  return Math.min(100, Math.max(6, Math.round(pct)));
};
