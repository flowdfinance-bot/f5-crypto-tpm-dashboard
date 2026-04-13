# F5 Crypto — TPM Valuation Dashboard

Token Price Multiple (TPM) valuation framework for crypto assets. Internal dashboard for the F5 Crypto Fund.

## Overview

Systematically evaluates revenue-generating crypto tokens by measuring real cashflow accrual to token holders. Separates "Productive Claims" from "Governance Optionality" and "Cashflow Negative" tokens.

### Key Metrics
- **GEO** — Gross Economic Output (Protocol Fees TTM)
- **PTR** — Product Tokenholder Revenue (Burns, Buybacks, Distributions)
- **ED** — Emissions Dilution (Net Supply Increase x Price)
- **PTVF** — Product Tokenholder Value Flow (PTR - ED)
- **TPM** — Token Price Multiple (FDV / PTVF)
- **NTY** — Net Tokenholder Yield (PTVF / FDV)
- **Capture Strength** — PTR / GEO

## Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Charts:** Recharts
- **Storage:** Vercel Blob (daily snapshots, 90-day history)
- **Data:** DefiLlama (fees, revenue), CoinGecko (price, FDV, supply)
- **Deploy:** Vercel (auto-deploy from GitHub)

## Setup

```bash
# Clone and install
git clone <repo-url>
cd f5-crypto-tpm-dashboard
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Run development server
npm run dev
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | Production | Vercel Blob token (auto-set when Blob store is linked) |
| `COINGECKO_API_KEY` | Optional | CoinGecko Pro API key (removes rate limits) |
| `CRON_SECRET` | Production | Vercel Cron authorization secret |

## Data Refresh

Daily at **08:00 Europe/Berlin** via Vercel Cron (`/api/refresh`).

Manual trigger: `GET /api/refresh`

### Pipeline
1. Fetch fees + revenue from DefiLlama (parallel)
2. Fetch market data from CoinGecko
3. Calculate TPM metrics per token
4. Score data quality (0-100)
5. Persist snapshot to Vercel Blob
6. Update 90-day rolling history
7. Clean up old snapshots

## Pages

- `/` — Main dashboard with token table, charts, tabs (Overview, Revenue Generating, Screener, Needs Review, Insufficient Data)
- `/token/[id]` — Token detail with metrics breakdown, source comparison, historical charts
- `/screener` — Investment screener (PTVF > 0, TPM < 30, Capture > 20%)
- `/sectors` — Sector heatmap, scatter plot, capture strength comparison
- `/correlation` — Correlation Lab (requires 30+ days of history)
- `/methodology` — Full methodology documentation

## noindex Policy

This dashboard is not indexed by search engines:
- `robots.txt` with `Disallow: /`
- `<meta name="robots" content="noindex,nofollow">`
- `X-Robots-Tag: noindex, nofollow` header
