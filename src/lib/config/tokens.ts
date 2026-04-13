import type { TokenConfig } from "@/lib/types";

/**
 * Mandatory token universe. Each entry maps a CoinGecko ID to the
 * DefiLlama protocol slugs whose fees/revenue should be aggregated.
 *
 * Value accrual descriptions sourced from Blockworks Token Transparency
 * Framework + manual curation.
 */
export const MANDATORY_TOKENS: TokenConfig[] = [
  // ── L1 / L2 ──
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["ethereum"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "Base fees are burned via EIP-1559. Priority fees go to validators.",
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["solana"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "50% of base fees and priority fees are burned (SIMD-0096). Remainder goes to validators.",
  },
  {
    id: "toncoin",
    symbol: "TON",
    name: "TON",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["ton"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "Transaction fees are partially burned. Validator rewards from inflation.",
  },
  {
    id: "sui",
    symbol: "SUI",
    name: "Sui",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["sui"],
    valueAccrualTag: "Treasury",
    valueAccrualDescription:
      "Storage fees go to a storage fund. Gas fees distributed to validators.",
  },
  {
    id: "near",
    symbol: "NEAR",
    name: "NEAR Protocol",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["near"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "70% of transaction fees are burned. 30% goes to contract developers.",
  },
  {
    id: "binancecoin",
    symbol: "BNB",
    name: "BNB Chain",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["bsc"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "BNB Auto-Burn reduces supply quarterly based on price and blocks. Gas fees partially burned (BEP-95).",
  },
  {
    id: "avalanche-2",
    symbol: "AVAX",
    name: "Avalanche",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["avalanche"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "All C-Chain transaction fees are burned.",
  },
  {
    id: "tron",
    symbol: "TRX",
    name: "TRON",
    sector: "L1",
    mandatory: true,
    defillamaProtocols: ["tron"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "Transaction fees are burned. Bandwidth/energy model with staking rewards.",
  },

  // ── DEX ──
  {
    id: "uniswap",
    symbol: "UNI",
    name: "Uniswap",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: ["uniswap-v2", "uniswap-v3", "uniswap-v4"],
    valueAccrualTag: "No Claim",
    valueAccrualDescription:
      "Fee switch not activated — no direct tokenholder claim. All trading fees go to LPs.",
  },
  {
    id: "jupiter-exchange-solana",
    symbol: "JUP",
    name: "Jupiter",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: [
      "jupiter-aggregator",
      "jupiter-perpetual-exchange",
      "jupiter-dca",
      "jupiter-limit",
    ],
    valueAccrualTag: "Buyback",
    valueAccrualDescription:
      "50% of protocol fees are used for JUP buybacks via the Litterbox Trust.",
  },
  {
    id: "aerodrome-finance",
    symbol: "AERO",
    name: "Aerodrome",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: ["aerodrome-v1", "aerodrome-slipstream"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "veAERO lockers receive 100% of trading fees and bribes as weekly distributions.",
  },
  {
    id: "pancakeswap-token",
    symbol: "CAKE",
    name: "PancakeSwap",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: ["pancakeswap", "pancakeswap-v3"],
    valueAccrualTag: "Burn",
    valueAccrualDescription:
      "Portion of trading fees used for CAKE buyback and burn. veCAKE model for governance.",
  },
  {
    id: "raydium",
    symbol: "RAY",
    name: "Raydium",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: ["raydium", "raydium-v3"],
    valueAccrualTag: "Buyback",
    valueAccrualDescription:
      "Protocol fee share used for RAY buybacks. AcceleRaytor launchpad fees also contribute.",
  },
  {
    id: "curve-dao-token",
    symbol: "CRV",
    name: "Curve",
    sector: "DEX",
    mandatory: true,
    defillamaProtocols: ["curve-finance", "curve-dex"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "veCRV holders receive 50% of all trading fees as weekly 3CRV distributions.",
  },

  // ── Perp DEX ──
  {
    id: "hyperliquid",
    symbol: "HYPE",
    name: "Hyperliquid",
    sector: "Perp DEX",
    mandatory: true,
    defillamaProtocols: [
      "hyperliquid-perps",
      "hyperliquid-spot-orderbook",
      "hyperliquid-l1",
    ],
    valueAccrualTag: "Buyback",
    valueAccrualDescription:
      "~97% of fees are used for HYPE token buybacks via the Assistance Fund.",
  },
  {
    id: "dydx-chain",
    symbol: "DYDX",
    name: "dYdX",
    sector: "Perp DEX",
    mandatory: true,
    defillamaProtocols: ["dydx-v4"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "100% of trading fees distributed to DYDX stakers on the dYdX Chain.",
  },
  {
    id: "gmx",
    symbol: "GMX",
    name: "GMX",
    sector: "Perp DEX",
    mandatory: true,
    defillamaProtocols: ["gmx-v1-perps", "gmx-v2-perps"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "30% of platform fees distributed to GMX stakers in ETH/AVAX.",
  },
  {
    id: "drift-protocol",
    symbol: "DRIFT",
    name: "Drift",
    sector: "Perp DEX",
    mandatory: true,
    defillamaProtocols: ["drift-protocol"],
    valueAccrualTag: "Treasury",
    valueAccrualDescription:
      "Protocol fees flow to DAO treasury. No direct tokenholder distribution yet.",
  },

  // ── Lending ──
  {
    id: "aave",
    symbol: "AAVE",
    name: "Aave",
    sector: "Lending",
    mandatory: true,
    defillamaProtocols: ["aave-v2", "aave-v3", "aave-v4"],
    valueAccrualTag: "Buyback",
    valueAccrualDescription:
      "Active buyback program (~$1M/week). Tokens go to DAO Safety Module and treasury.",
  },
  {
    id: "morpho",
    symbol: "MORPHO",
    name: "Morpho",
    sector: "Lending",
    mandatory: true,
    defillamaProtocols: ["morpho", "morpho-blue"],
    valueAccrualTag: "Unclear",
    valueAccrualDescription:
      "Fee switch exists but not activated. Revenue accumulates in protocol. Tokenomics under development.",
  },
  {
    id: "compound-governance-token",
    symbol: "COMP",
    name: "Compound",
    sector: "Lending",
    mandatory: true,
    defillamaProtocols: ["compound-v2", "compound-v3"],
    valueAccrualTag: "Treasury",
    valueAccrualDescription:
      "Reserve factor revenue flows to DAO treasury. No direct tokenholder distribution.",
  },
  {
    id: "kamino",
    symbol: "KMNO",
    name: "Kamino",
    sector: "Lending",
    mandatory: true,
    defillamaProtocols: ["kamino-lending", "kamino"],
    valueAccrualTag: "Unclear",
    valueAccrualDescription:
      "Revenue from lending spreads and liquidity vaults. Token value accrual mechanism TBD.",
  },

  // ── LSD ──
  {
    id: "lido-dao",
    symbol: "LDO",
    name: "Lido",
    sector: "LSD",
    mandatory: true,
    defillamaProtocols: ["lido"],
    valueAccrualTag: "No Claim",
    valueAccrualDescription:
      "No direct tokenholder claim. Revenue (10% of staking rewards) flows to DAO treasury and node operators.",
  },
  {
    id: "jito-governance-token",
    symbol: "JTO",
    name: "Jito",
    sector: "LSD",
    mandatory: true,
    defillamaProtocols: ["jito"],
    valueAccrualTag: "Treasury",
    valueAccrualDescription:
      "MEV tips and staking commission flow to DAO treasury. No direct JTO holder distribution.",
  },
  {
    id: "rocket-pool",
    symbol: "RPL",
    name: "Rocket Pool",
    sector: "LSD",
    mandatory: true,
    defillamaProtocols: ["rocket-pool"],
    valueAccrualTag: "No Claim",
    valueAccrualDescription:
      "RPL required as collateral by node operators. Protocol commission on staking rewards, no direct distribution.",
  },

  // ── CDP / Stable ──
  {
    id: "sky",
    symbol: "SKY",
    name: "Sky (MakerDAO)",
    sector: "CDP / Stable",
    mandatory: true,
    defillamaProtocols: ["sky-lending"],
    valueAccrualTag: "Buyback",
    valueAccrualDescription:
      "Smart Burn Engine: surplus revenue triggers SKY/MKR buyback and burn.",
  },
  {
    id: "frax-share",
    symbol: "FXS",
    name: "Frax",
    sector: "CDP / Stable",
    mandatory: true,
    defillamaProtocols: ["frax-finance", "frax-ether"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "veFXS holders receive protocol revenue distributions. Frax operates multiple yield products.",
  },

  // ── Yield ──
  {
    id: "pendle",
    symbol: "PENDLE",
    name: "Pendle",
    sector: "Yield",
    mandatory: true,
    defillamaProtocols: ["pendle"],
    valueAccrualTag: "Distribution",
    valueAccrualDescription:
      "vePENDLE holders receive 80% of swap fees as distributions + boosted pool rewards.",
  },
  {
    id: "ethena",
    symbol: "ENA",
    name: "Ethena",
    sector: "Yield",
    mandatory: true,
    defillamaProtocols: ["ethena"],
    valueAccrualTag: "Treasury",
    valueAccrualDescription:
      "Revenue from funding rate arbitrage. Reserve fund accrual, no direct ENA holder distribution.",
  },

  // ── Oracle ──
  {
    id: "chainlink",
    symbol: "LINK",
    name: "Chainlink",
    sector: "Oracle",
    mandatory: true,
    defillamaProtocols: ["chainlink"],
    valueAccrualTag: "No Claim",
    valueAccrualDescription:
      "LINK used to pay node operators. No protocol-level fee accrual to token holders.",
  },
  {
    id: "pyth-network",
    symbol: "PYTH",
    name: "Pyth Network",
    sector: "Oracle",
    mandatory: true,
    defillamaProtocols: ["pyth-network"],
    valueAccrualTag: "Unclear",
    valueAccrualDescription:
      "Data fees collected in protocol. PYTH governance token, value accrual mechanism under development.",
  },
];

/**
 * Minimum annual revenue (USD) for auto-discovery of revenue-generating tokens
 * from DefiLlama.
 */
export const AUTO_DISCOVERY_MIN_REVENUE_TTM = 1_000_000;

/**
 * Get all mandatory token CoinGecko IDs.
 */
export function getMandatoryTokenIds(): string[] {
  return MANDATORY_TOKENS.map((t) => t.id);
}

/**
 * Find a token config by CoinGecko ID.
 */
export function getTokenConfig(id: string): TokenConfig | undefined {
  return MANDATORY_TOKENS.find((t) => t.id === id);
}

/**
 * Find a token config by symbol.
 */
export function getTokenBySymbol(symbol: string): TokenConfig | undefined {
  return MANDATORY_TOKENS.find(
    (t) => t.symbol.toLowerCase() === symbol.toLowerCase()
  );
}
