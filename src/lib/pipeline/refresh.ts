import {
  fetchAllFees,
  fetchAllRevenue,
  aggregateFees,
  aggregateRevenue,
} from "@/lib/api/defillama";
import { fetchMarketData } from "@/lib/api/coingecko";
import { calculateTPMMetrics } from "@/lib/calculations/metrics";
import { calculateDataQuality } from "@/lib/calculations/quality";
import { MANDATORY_TOKENS, getMandatoryTokenIds } from "@/lib/config/tokens";
import type { TokenData, Snapshot } from "@/lib/types";

/**
 * Run the full data refresh pipeline:
 * 1. Fetch fees + revenue from DefiLlama (parallel)
 * 2. Fetch market data from CoinGecko
 * 3. Calculate TPM metrics per token
 * 4. Score data quality
 * 5. Return a complete Snapshot
 */
export async function runRefreshPipeline(): Promise<Snapshot> {
  const startTime = Date.now();
  const errors: string[] = [];

  // Step 1: Fetch all data sources in parallel
  const [allFees, allRevenue, marketData] = await Promise.all([
    fetchAllFees().catch((e) => {
      errors.push(`DefiLlama fees: ${e.message}`);
      return new Map() as Awaited<ReturnType<typeof fetchAllFees>>;
    }),
    fetchAllRevenue().catch((e) => {
      errors.push(`DefiLlama revenue: ${e.message}`);
      return new Map() as Awaited<ReturnType<typeof fetchAllRevenue>>;
    }),
    fetchMarketData(getMandatoryTokenIds()).catch((e) => {
      errors.push(`CoinGecko: ${e.message}`);
      return new Map() as Awaited<ReturnType<typeof fetchMarketData>>;
    }),
  ]);

  // Step 2: Process each mandatory token
  const tokens: TokenData[] = [];
  let revenueGeneratingCount = 0;

  for (const config of MANDATORY_TOKENS) {
    try {
      // Aggregate fees across all DefiLlama protocol slugs
      const { aggregated: aggFees, matched: matchedFees } = aggregateFees(
        allFees,
        config.defillamaProtocols
      );

      const { aggregated: aggRevenue, matched: matchedRevenue } =
        aggregateRevenue(allRevenue, config.defillamaProtocols);

      // Get market data
      const market = marketData.get(config.id) ?? null;

      // Calculate TPM metrics
      const metrics = calculateTPMMetrics(
        config,
        aggFees,
        aggRevenue,
        market
      );

      // Calculate data quality
      const quality = calculateDataQuality(
        metrics,
        matchedFees,
        matchedRevenue
      );

      // Track revenue-generating tokens
      if (metrics.revenue !== null && metrics.revenue > 0) {
        revenueGeneratingCount++;
      }

      tokens.push({
        config,
        metrics,
        quality,
        market,
        fees: { defillama: matchedFees },
        revenueData: { defillama: matchedRevenue },
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      errors.push(
        `Token ${config.symbol}: ${e instanceof Error ? e.message : String(e)}`
      );
    }
  }

  const durationMs = Date.now() - startTime;

  return {
    date: new Date().toISOString().split("T")[0],
    tokens,
    metadata: {
      refreshedAt: new Date().toISOString(),
      durationMs,
      errors,
      tokenCount: tokens.length,
      revenueGeneratingCount,
    },
  };
}
