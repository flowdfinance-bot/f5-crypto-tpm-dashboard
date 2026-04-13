import type {
  TPMMetrics,
  Classification,
  TokenConfig,
  DefiLlamaFees,
  DefiLlamaRevenue,
  CoinGeckoData,
} from "@/lib/types";

/**
 * Calculate all TPM framework metrics for a single token.
 *
 * GEO = Fees TTM (from DefiLlama)
 * PTR = Product Tokenholder Revenue — depends on value accrual mechanism
 * ED  = Emissions Dilution = Net Supply Increase × Price
 * PTVF = PTR − ED
 * TPM  = FDV / PTVF (only if PTVF > 0)
 * NTY  = PTVF / FDV
 * Capture Strength = PTR / GEO
 */
export function calculateTPMMetrics(
  config: TokenConfig,
  fees: DefiLlamaFees | null,
  revenue: DefiLlamaRevenue | null,
  market: CoinGeckoData | null
): TPMMetrics {
  const geo = fees?.total1y ?? null;
  const revenueVal = revenue?.total1y ?? null;

  // PTR estimation based on value accrual tag
  const ptr = estimatePTR(config, revenueVal, geo);

  // ED: emissions dilution — requires on-chain inflation data
  // For now we leave it null; will be populated from on-chain data or manual input
  const inflationTokens: number | null = null;
  const price = market?.currentPrice ?? null;
  const ed =
    inflationTokens !== null && price !== null
      ? inflationTokens * price
      : null;

  const fdv = market?.fullyDilutedValuation ?? null;

  // PTVF = PTR - ED
  const ptvf = computePTVF(ptr, ed);

  // TPM = FDV / PTVF (only when PTVF > 0)
  const tpm =
    ptvf !== null && ptvf > 0 && fdv !== null ? fdv / ptvf : null;

  // NTY = PTVF / FDV
  const nty =
    ptvf !== null && fdv !== null && fdv > 0 ? ptvf / fdv : null;

  // Capture Strength = PTR / GEO
  const captureStrength =
    ptr !== null && geo !== null && geo > 0 ? ptr / geo : null;

  const classification = classify(ptvf, captureStrength);

  return {
    geo,
    revenue: revenueVal,
    ptr,
    inflationTokens,
    ed,
    fdv,
    price,
    ptvf,
    tpm,
    nty,
    captureStrength,
    classification,
  };
}

/**
 * Estimate PTR based on token's value accrual mechanism.
 *
 * For tokens with direct claims (Burn, Buyback, Distribution):
 *   PTR ≈ revenue (protocol revenue that accrues to token holders)
 *
 * For tokens with no claim or treasury-only:
 *   PTR = 0
 *
 * This is a simplified estimation. Manual overrides can be provided
 * via the config for tokens where the relationship is more nuanced.
 */
function estimatePTR(
  config: TokenConfig,
  revenue: number | null,
  _geo: number | null
): number | null {
  if (revenue === null) return null;

  switch (config.valueAccrualTag) {
    case "Burn":
    case "Buyback":
    case "Distribution":
      // Revenue represents the portion that accrues to token holders
      return revenue;
    case "Treasury":
      // Revenue goes to treasury, not directly to holders
      // Still track it but mark as 0 for PTR
      return 0;
    case "No Claim":
      return 0;
    case "Unclear":
      // Conservative: treat as 0 until clarified
      return 0;
    default:
      return null;
  }
}

/**
 * PTVF = PTR - ED
 * If ED is unknown, PTVF = PTR (optimistic, flagged in quality)
 */
function computePTVF(ptr: number | null, ed: number | null): number | null {
  if (ptr === null) return null;
  if (ed === null) return ptr; // ED unknown → PTVF = PTR (flagged)
  return ptr - ed;
}

/**
 * Classify token based on PTVF and Capture Strength.
 *
 * 🟢 Productive Claim: PTVF > 0, Capture Strength > 30%
 * 🟡 Governance Optionality: PTVF ≈ 0
 * 🔴 Cashflow Negative: PTVF < 0
 */
function classify(
  ptvf: number | null,
  captureStrength: number | null
): Classification | null {
  if (ptvf === null) return null;

  if (ptvf < 0) return "Cashflow Negative";

  if (ptvf === 0 || (captureStrength !== null && captureStrength < 0.01)) {
    return "Governance Optionality";
  }

  if (ptvf > 0 && captureStrength !== null && captureStrength >= 0.3) {
    return "Productive Claim";
  }

  // PTVF > 0 but capture strength < 30%
  if (ptvf > 0) return "Governance Optionality";

  return null;
}

/**
 * Format a number as compact USD (e.g., $1.2B, $350M, $12.5K).
 */
export function formatUSD(value: number | null): string {
  if (value === null) return "—";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

/**
 * Format a multiple (e.g., 12.3x, —).
 */
export function formatMultiple(value: number | null): string {
  if (value === null) return "—";
  return `${value.toFixed(1)}x`;
}

/**
 * Format a percentage (e.g., 2.1%, -0.6%).
 */
export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return `${(value * 100).toFixed(1)}%`;
}
