import type { CoinGeckoData } from "@/lib/types";

const BASE_URL = "https://api.coingecko.com/api/v3";

// CoinGecko free tier: ~30 requests/minute
const RATE_LIMIT_DELAY = 2500; // ms between requests

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch market data for a batch of CoinGecko IDs (max 250 per request).
 */
export async function fetchMarketData(
  ids: string[]
): Promise<Map<string, CoinGeckoData>> {
  const map = new Map<string, CoinGeckoData>();

  // CoinGecko /coins/markets accepts up to 250 IDs per request
  const batchSize = 250;
  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize);
    const idsParam = batch.join(",");

    const url = `${BASE_URL}/coins/markets?vs_currency=usd&ids=${idsParam}&order=market_cap_desc&per_page=${batchSize}&page=1&sparkline=false&price_change_percentage=24h,7d,30d`;

    const headers: Record<string, string> = {};
    const apiKey = process.env.COINGECKO_API_KEY;
    if (apiKey) {
      headers["x-cg-demo-api-key"] = apiKey;
    }

    const res = await fetch(url, { headers });

    if (res.status === 429) {
      // Rate limited — wait and retry
      await sleep(60_000);
      const retry = await fetch(url, { headers });
      if (!retry.ok) {
        throw new Error(`CoinGecko rate limit retry failed: ${retry.status}`);
      }
      const data = await retry.json();
      parseBatch(data, map);
    } else if (!res.ok) {
      throw new Error(`CoinGecko API error: ${res.status} ${res.statusText}`);
    } else {
      const data = await res.json();
      parseBatch(data, map);
    }

    // Rate limit between batches
    if (i + batchSize < ids.length) {
      await sleep(RATE_LIMIT_DELAY);
    }
  }

  return map;
}

interface CoinGeckoMarketItem {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  fully_diluted_valuation: number | null;
  total_supply: number | null;
  max_supply: number | null;
  circulating_supply: number;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  price_change_percentage_30d_in_currency?: number | null;
}

function parseBatch(
  items: CoinGeckoMarketItem[],
  map: Map<string, CoinGeckoData>
) {
  for (const item of items) {
    map.set(item.id, {
      id: item.id,
      symbol: item.symbol.toUpperCase(),
      name: item.name,
      currentPrice: item.current_price,
      marketCap: item.market_cap,
      fullyDilutedValuation: item.fully_diluted_valuation ?? null,
      totalSupply: item.total_supply ?? null,
      maxSupply: item.max_supply ?? null,
      circulatingSupply: item.circulating_supply,
      priceChange24h: item.price_change_percentage_24h_in_currency ?? null,
      priceChange7d: item.price_change_percentage_7d_in_currency ?? null,
      priceChange30d: item.price_change_percentage_30d_in_currency ?? null,
    });
  }
}

/**
 * Fetch the top N coins by market cap from CoinGecko.
 * Used for universe expansion / auto-discovery context.
 */
export async function fetchTopCoins(n: number = 100): Promise<CoinGeckoData[]> {
  const perPage = Math.min(n, 250);
  const pages = Math.ceil(n / perPage);
  const results: CoinGeckoData[] = [];

  for (let page = 1; page <= pages; page++) {
    const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false`;

    const headers: Record<string, string> = {};
    const apiKey = process.env.COINGECKO_API_KEY;
    if (apiKey) {
      headers["x-cg-demo-api-key"] = apiKey;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`CoinGecko top coins error: ${res.status}`);
    }

    const data: CoinGeckoMarketItem[] = await res.json();
    for (const item of data) {
      results.push({
        id: item.id,
        symbol: item.symbol.toUpperCase(),
        name: item.name,
        currentPrice: item.current_price,
        marketCap: item.market_cap,
        fullyDilutedValuation: item.fully_diluted_valuation ?? null,
        totalSupply: item.total_supply ?? null,
        maxSupply: item.max_supply ?? null,
        circulatingSupply: item.circulating_supply,
        priceChange24h: item.price_change_percentage_24h_in_currency ?? null,
        priceChange7d: item.price_change_percentage_7d_in_currency ?? null,
        priceChange30d: item.price_change_percentage_30d_in_currency ?? null,
      });
    }

    if (page < pages) await sleep(RATE_LIMIT_DELAY);
  }

  return results.slice(0, n);
}
