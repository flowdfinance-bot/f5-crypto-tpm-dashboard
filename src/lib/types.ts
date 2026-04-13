// ── Token Universe & Configuration ──

export type Sector =
  | "L1"
  | "L2"
  | "DEX"
  | "Perp DEX"
  | "Lending"
  | "LSD"
  | "CDP / Stable"
  | "Yield"
  | "Oracle"
  | "Bridge"
  | "NFT / Gaming"
  | "Other";

export type ValueAccrualTag =
  | "Burn"
  | "Buyback"
  | "Distribution"
  | "Treasury"
  | "No Claim"
  | "Unclear";

export type Classification = "Productive Claim" | "Governance Optionality" | "Cashflow Negative";

export interface TokenConfig {
  id: string; // CoinGecko ID
  symbol: string;
  name: string;
  sector: Sector;
  mandatory: boolean;
  defillamaProtocols: string[]; // DefiLlama protocol slugs to aggregate
  valueAccrualTag: ValueAccrualTag;
  valueAccrualDescription: string;
  notes?: string;
}

// ── Raw Data from Sources ──

export interface DefiLlamaFees {
  protocol: string;
  total24h: number | null;
  total7d: number | null;
  total30d: number | null;
  total1y: number | null;
  totalAllTime: number | null;
  category: string;
  chains: string[];
}

export interface DefiLlamaRevenue {
  protocol: string;
  total24h: number | null;
  total7d: number | null;
  total30d: number | null;
  total1y: number | null;
  category: string;
}

export interface CoinGeckoData {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  marketCap: number;
  fullyDilutedValuation: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  circulatingSupply: number;
  priceChange24h: number | null;
  priceChange7d: number | null;
  priceChange30d: number | null;
}

// ── Calculated Metrics (TPM Framework) ──

export interface TPMMetrics {
  // Raw inputs
  geo: number | null; // Gross Economic Output (Fees TTM, USD)
  revenue: number | null; // Protocol Revenue TTM (USD)
  ptr: number | null; // Product Tokenholder Revenue TTM (USD)
  inflationTokens: number | null; // Net new tokens emitted TTM
  ed: number | null; // Emissions Dilution (inflationTokens * price, USD)
  fdv: number | null; // Fully Diluted Valuation (USD)
  price: number | null; // Current token price (USD)

  // Derived
  ptvf: number | null; // Product Tokenholder Value Flow = PTR - ED
  tpm: number | null; // Token Price Multiple = FDV / PTVF (only if PTVF > 0)
  nty: number | null; // Net Tokenholder Yield = PTVF / FDV
  captureStrength: number | null; // PTR / GEO

  // Classification
  classification: Classification | null;
}

// ── Data Quality ──

export interface SourceValue {
  source: string;
  value: number | null;
  url?: string;
  timestamp: string;
}

export type DataCoverage = "available" | "partial" | "missing";

export interface DataQuality {
  score: number; // 0–100
  geoStatus: DataCoverage;
  ptrStatus: DataCoverage;
  edStatus: DataCoverage;
  discrepancies: Discrepancy[];
}

export interface Discrepancy {
  metric: string;
  sources: SourceValue[];
  percentDiff: number; // absolute % difference between sources
  severity: "ok" | "warning" | "critical"; // <5%, 5-15%, >15%
}

// ── Complete Token Data (stored in Blob) ──

export interface TokenData {
  config: TokenConfig;
  metrics: TPMMetrics;
  quality: DataQuality;
  market: CoinGeckoData | null;
  fees: {
    defillama: DefiLlamaFees[];
  };
  revenueData: {
    defillama: DefiLlamaRevenue[];
  };
  updatedAt: string;
}

// ── Snapshot (persisted daily) ──

export interface Snapshot {
  date: string; // ISO date
  tokens: TokenData[];
  metadata: {
    refreshedAt: string;
    durationMs: number;
    errors: string[];
    tokenCount: number;
    revenueGeneratingCount: number;
  };
}

// ── Historical Data Point (compressed for 90-day storage) ──

export interface HistoricalDataPoint {
  date: string;
  price: number | null;
  fdv: number | null;
  geo: number | null;
  ptr: number | null;
  ed: number | null;
  ptvf: number | null;
  tpm: number | null;
  nty: number | null;
  captureStrength: number | null;
}

export interface TokenHistory {
  tokenId: string;
  symbol: string;
  dataPoints: HistoricalDataPoint[];
}
