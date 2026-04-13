import type { DefiLlamaFees, DefiLlamaRevenue } from "@/lib/types";

const BASE_URL = "https://api.llama.fi";

interface RawProtocol {
  name: string;
  displayName?: string;
  module: string;
  category: string;
  chains: string[];
  total24h: number | null;
  total7d: number | null;
  total30d: number | null;
  total1y: number | null;
  totalAllTime: number | null;
  defillamaId?: string;
  [key: string]: unknown;
}

interface OverviewResponse {
  protocols: RawProtocol[];
  [key: string]: unknown;
}

/**
 * Fetch all protocol fees from DefiLlama.
 * Returns the full list — caller filters by protocol slug.
 */
export async function fetchAllFees(): Promise<Map<string, DefiLlamaFees>> {
  const url = `${BASE_URL}/overview/fees?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true`;
  const res = await fetch(url, { next: { revalidate: 3600 } });

  if (!res.ok) {
    throw new Error(`DefiLlama fees API error: ${res.status} ${res.statusText}`);
  }

  const data: OverviewResponse = await res.json();
  const map = new Map<string, DefiLlamaFees>();

  for (const p of data.protocols) {
    const slug = p.module || p.name.toLowerCase().replace(/\s+/g, "-");
    map.set(slug, {
      protocol: p.name,
      total24h: p.total24h ?? null,
      total7d: p.total7d ?? null,
      total30d: p.total30d ?? null,
      total1y: p.total1y ?? null,
      totalAllTime: p.totalAllTime ?? null,
      category: p.category,
      chains: p.chains ?? [],
    });

    // Also index by display name slug for easier lookup
    if (p.displayName) {
      const displaySlug = p.displayName.toLowerCase().replace(/\s+/g, "-");
      if (!map.has(displaySlug)) {
        map.set(displaySlug, map.get(slug)!);
      }
    }

    // Index by name slug
    const nameSlug = p.name.toLowerCase().replace(/\s+/g, "-");
    if (!map.has(nameSlug)) {
      map.set(nameSlug, map.get(slug)!);
    }
  }

  return map;
}

/**
 * Fetch all protocol revenue from DefiLlama.
 * Uses the dataType=dailyRevenue parameter.
 */
export async function fetchAllRevenue(): Promise<Map<string, DefiLlamaRevenue>> {
  const url = `${BASE_URL}/overview/fees?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true&dataType=dailyRevenue`;
  const res = await fetch(url, { next: { revalidate: 3600 } });

  if (!res.ok) {
    throw new Error(`DefiLlama revenue API error: ${res.status} ${res.statusText}`);
  }

  const data: OverviewResponse = await res.json();
  const map = new Map<string, DefiLlamaRevenue>();

  for (const p of data.protocols) {
    const slug = p.module || p.name.toLowerCase().replace(/\s+/g, "-");
    map.set(slug, {
      protocol: p.name,
      total24h: p.total24h ?? null,
      total7d: p.total7d ?? null,
      total30d: p.total30d ?? null,
      total1y: p.total1y ?? null,
      category: p.category,
    });

    if (p.displayName) {
      const displaySlug = p.displayName.toLowerCase().replace(/\s+/g, "-");
      if (!map.has(displaySlug)) {
        map.set(displaySlug, map.get(slug)!);
      }
    }

    const nameSlug = p.name.toLowerCase().replace(/\s+/g, "-");
    if (!map.has(nameSlug)) {
      map.set(nameSlug, map.get(slug)!);
    }
  }

  return map;
}

/**
 * Aggregate fees for a token from multiple DefiLlama protocol slugs.
 */
export function aggregateFees(
  allFees: Map<string, DefiLlamaFees>,
  slugs: string[]
): { aggregated: DefiLlamaFees | null; matched: DefiLlamaFees[] } {
  const matched: DefiLlamaFees[] = [];

  for (const slug of slugs) {
    const data = allFees.get(slug);
    if (data) matched.push(data);
  }

  if (matched.length === 0) return { aggregated: null, matched };

  const sum = (vals: (number | null)[]): number | null => {
    const valid = vals.filter((v): v is number => v !== null);
    return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) : null;
  };

  return {
    aggregated: {
      protocol: matched.map((m) => m.protocol).join(" + "),
      total24h: sum(matched.map((m) => m.total24h)),
      total7d: sum(matched.map((m) => m.total7d)),
      total30d: sum(matched.map((m) => m.total30d)),
      total1y: sum(matched.map((m) => m.total1y)),
      totalAllTime: sum(matched.map((m) => m.totalAllTime)),
      category: matched[0].category,
      chains: [...new Set(matched.flatMap((m) => m.chains))],
    },
    matched,
  };
}

/**
 * Aggregate revenue for a token from multiple DefiLlama protocol slugs.
 */
export function aggregateRevenue(
  allRevenue: Map<string, DefiLlamaRevenue>,
  slugs: string[]
): { aggregated: DefiLlamaRevenue | null; matched: DefiLlamaRevenue[] } {
  const matched: DefiLlamaRevenue[] = [];

  for (const slug of slugs) {
    const data = allRevenue.get(slug);
    if (data) matched.push(data);
  }

  if (matched.length === 0) return { aggregated: null, matched };

  const sum = (vals: (number | null)[]): number | null => {
    const valid = vals.filter((v): v is number => v !== null);
    return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) : null;
  };

  return {
    aggregated: {
      protocol: matched.map((m) => m.protocol).join(" + "),
      total24h: sum(matched.map((m) => m.total24h)),
      total7d: sum(matched.map((m) => m.total7d)),
      total30d: sum(matched.map((m) => m.total30d)),
      total1y: sum(matched.map((m) => m.total1y)),
      category: matched[0].category,
    },
    matched,
  };
}

/**
 * Discover revenue-generating protocols from DefiLlama
 * that have annual revenue above the threshold.
 */
export function discoverRevenueGenerating(
  allRevenue: Map<string, DefiLlamaRevenue>,
  minRevenueTTM: number
): DefiLlamaRevenue[] {
  const results: DefiLlamaRevenue[] = [];

  for (const [, data] of allRevenue) {
    if (data.total1y !== null && data.total1y >= minRevenueTTM) {
      results.push(data);
    }
  }

  return results.sort((a, b) => (b.total1y ?? 0) - (a.total1y ?? 0));
}
