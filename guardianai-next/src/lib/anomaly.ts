import type { BaselineResult, ThroughputSample } from "@/lib/types";

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, value) => acc + value, 0) / values.length;
}

function stdDev(values: number[], mean: number): number {
  if (values.length <= 1) return 0;
  const variance =
    values.reduce((acc, value) => acc + (value - mean) ** 2, 0) /
    values.length;
  return Math.sqrt(variance);
}

export function computeBaseline(
  history: ThroughputSample[],
  incomingThroughputGbps: number,
): BaselineResult {
  const values = history.map((sample) => sample.value);
  const rollingAverage = average(values);
  const standardDeviation = stdDev(values, rollingAverage);
  const threshold = rollingAverage + 2.5 * standardDeviation;

  return {
    rollingAverage,
    standardDeviation,
    isSpike: incomingThroughputGbps > threshold && standardDeviation > 0,
  };
}
