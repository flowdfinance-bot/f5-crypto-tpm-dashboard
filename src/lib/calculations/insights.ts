import type { TokenData } from "@/lib/types";
import { formatUSD, formatMultiple, formatPercent } from "./metrics";

export interface Insight {
  text: string;
  type: "opportunity" | "signal" | "warning";
}

/**
 * Generate 3–5 auto-generated daily insights from the current data.
 */
export function generateInsights(tokens: TokenData[]): Insight[] {
  const insights: Insight[] = [];

  const withTPM = tokens.filter((t) => t.metrics.tpm !== null);
  const withCapture = tokens.filter((t) => t.metrics.captureStrength !== null);
  const withNTY = tokens.filter((t) => t.metrics.nty !== null);
  const productive = tokens.filter(
    (t) => t.metrics.classification === "Productive Claim"
  );

  // 1. Highest capture strength
  if (withCapture.length > 0) {
    const top = [...withCapture].sort(
      (a, b) => (b.metrics.captureStrength ?? 0) - (a.metrics.captureStrength ?? 0)
    )[0];
    insights.push({
      text: `${top.config.symbol} has the highest Capture Strength at ${formatPercent(top.metrics.captureStrength)} — strongest tokenholder revenue claim in the universe.`,
      type: "signal",
    });
  }

  // 2. Lowest TPM (best value)
  if (withTPM.length > 0) {
    const cheapest = [...withTPM].sort(
      (a, b) => (a.metrics.tpm ?? Infinity) - (b.metrics.tpm ?? Infinity)
    )[0];
    insights.push({
      text: `${cheapest.config.symbol} trades at ${formatMultiple(cheapest.metrics.tpm)} TPM — lowest (cheapest) in the universe.`,
      type: "opportunity",
    });
  }

  // 3. Highest NTY
  if (withNTY.length > 0) {
    const topYield = [...withNTY].sort(
      (a, b) => (b.metrics.nty ?? -Infinity) - (a.metrics.nty ?? -Infinity)
    )[0];
    if (topYield.metrics.nty !== null && topYield.metrics.nty > 0) {
      insights.push({
        text: `${topYield.config.symbol} offers ${formatPercent(topYield.metrics.nty)} Net Tokenholder Yield — highest in the universe.`,
        type: "opportunity",
      });
    }
  }

  // 4. Count productive vs total
  insights.push({
    text: `${productive.length} of ${tokens.length} tokens classify as "Productive Claim" — PTVF > 0 with Capture Strength > 30%.`,
    type: "signal",
  });

  // 5. Largest PTVF
  const withPTVF = tokens.filter(
    (t) => t.metrics.ptvf !== null && t.metrics.ptvf > 0
  );
  if (withPTVF.length > 0) {
    const largest = [...withPTVF].sort(
      (a, b) => (b.metrics.ptvf ?? 0) - (a.metrics.ptvf ?? 0)
    )[0];
    insights.push({
      text: `${largest.config.symbol} generates the largest PTVF at ${formatUSD(largest.metrics.ptvf)} TTM.`,
      type: "signal",
    });
  }

  // 6. Data quality warnings
  const lowQuality = tokens.filter((t) => t.quality.score < 40);
  if (lowQuality.length > 0) {
    insights.push({
      text: `${lowQuality.length} tokens have data quality score below 40 — review recommended.`,
      type: "warning",
    });
  }

  return insights.slice(0, 5);
}
