import type {
  DataQuality,
  DataCoverage,
  Discrepancy,
  SourceValue,
  DefiLlamaFees,
  DefiLlamaRevenue,
  TPMMetrics,
} from "@/lib/types";

/**
 * Calculate a data quality score (0–100) for a token based on
 * metric coverage, source agreement, and data freshness.
 */
export function calculateDataQuality(
  metrics: TPMMetrics,
  fees: DefiLlamaFees[],
  revenue: DefiLlamaRevenue[]
): DataQuality {
  const discrepancies: Discrepancy[] = [];

  // Check GEO coverage
  const geoStatus = getMetricCoverage(metrics.geo, fees.length > 0);

  // Check PTR coverage
  const ptrStatus = getMetricCoverage(metrics.ptr, revenue.length > 0);

  // Check ED coverage (emissions data)
  const edStatus: DataCoverage =
    metrics.ed !== null ? "available" : metrics.inflationTokens !== null ? "partial" : "missing";

  // Cross-check: if we have multiple fee sources, compare them
  if (fees.length > 1) {
    const feeValues: SourceValue[] = fees.map((f) => ({
      source: `DefiLlama: ${f.protocol}`,
      value: f.total1y,
      timestamp: new Date().toISOString(),
    }));
    const disc = checkDiscrepancy("GEO (Fees TTM)", feeValues);
    if (disc) discrepancies.push(disc);
  }

  // Cross-check revenue sources
  if (revenue.length > 1) {
    const revValues: SourceValue[] = revenue.map((r) => ({
      source: `DefiLlama: ${r.protocol}`,
      value: r.total1y,
      timestamp: new Date().toISOString(),
    }));
    const disc = checkDiscrepancy("Revenue TTM", revValues);
    if (disc) discrepancies.push(disc);
  }

  // Calculate overall score
  const score = computeScore(geoStatus, ptrStatus, edStatus, discrepancies);

  return {
    score,
    geoStatus,
    ptrStatus,
    edStatus,
    discrepancies,
  };
}

function getMetricCoverage(
  value: number | null,
  hasSource: boolean
): DataCoverage {
  if (value !== null && hasSource) return "available";
  if (hasSource) return "partial";
  return "missing";
}

/**
 * Compare values across sources. If percentage difference > threshold,
 * flag as warning or critical.
 */
function checkDiscrepancy(
  metric: string,
  sources: SourceValue[]
): Discrepancy | null {
  const validSources = sources.filter(
    (s): s is SourceValue & { value: number } => s.value !== null && s.value > 0
  );

  if (validSources.length < 2) return null;

  const values = validSources.map((s) => s.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const percentDiff = max > 0 ? ((max - min) / max) * 100 : 0;

  let severity: Discrepancy["severity"] = "ok";
  if (percentDiff > 15) severity = "critical";
  else if (percentDiff > 5) severity = "warning";

  if (severity === "ok") return null;

  return {
    metric,
    sources: validSources,
    percentDiff,
    severity,
  };
}

/**
 * Compute an overall quality score 0–100.
 *
 * Weights:
 * - GEO available: 25 pts
 * - PTR available: 25 pts
 * - ED available: 20 pts
 * - No critical discrepancies: 15 pts
 * - No warning discrepancies: 15 pts
 */
function computeScore(
  geoStatus: DataCoverage,
  ptrStatus: DataCoverage,
  edStatus: DataCoverage,
  discrepancies: Discrepancy[]
): number {
  let score = 0;

  // Coverage scores
  score += coveragePoints(geoStatus, 25);
  score += coveragePoints(ptrStatus, 25);
  score += coveragePoints(edStatus, 20);

  // Discrepancy penalties
  const hasCritical = discrepancies.some((d) => d.severity === "critical");
  const hasWarning = discrepancies.some((d) => d.severity === "warning");

  if (!hasCritical) score += 15;
  else score += 0;

  if (!hasWarning) score += 15;
  else score += 7;

  return Math.round(score);
}

function coveragePoints(status: DataCoverage, maxPoints: number): number {
  switch (status) {
    case "available":
      return maxPoints;
    case "partial":
      return Math.round(maxPoints * 0.5);
    case "missing":
      return 0;
  }
}

/**
 * Determine if a token has sufficient data for the main view
 * or should go to the "Insufficient Data" tab.
 */
export function hasSufficientData(quality: DataQuality): boolean {
  // Need at least GEO or PTR data
  return quality.geoStatus !== "missing" || quality.ptrStatus !== "missing";
}

/**
 * Determine if a token has data conflicts that need review.
 */
export function needsReview(quality: DataQuality): boolean {
  return quality.discrepancies.some((d) => d.severity === "critical");
}
