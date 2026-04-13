export default function MethodologyPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold">Methodology</h1>

      <section>
        <h2 className="text-lg font-medium mb-3">TPM Framework Overview</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The Token Price Multiple (TPM) framework evaluates crypto tokens
          based on their actual cashflow accrual to token holders. It separates
          tokens with real economic claims from those relying on governance
          optionality or emissions-subsidized growth.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Variable Definitions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Variable</th>
                <th className="text-left px-3 py-2 font-medium">Definition</th>
                <th className="text-left px-3 py-2 font-medium">Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <Row
                variable="GEO"
                definition="Gross Economic Output. L1: User Fees + MEV. DEX: Trading Fees. Lending: Borrow Interest. Perps: Trading Fees. LSD: Staking Rewards. CDP: Stability Fees."
                unit="USD TTM"
              />
              <Row
                variable="PTR"
                definition="Product Tokenholder Revenue. Only: Burns, Fee Distributions, Product-native Buybacks, In-Product Reward Claims. Excludes: Treasury, DAO Farming, Foundation."
                unit="USD TTM"
              />
              <Row
                variable="ED"
                definition="Emissions Dilution. Net Supply Increase x Token Price."
                unit="USD TTM"
              />
              <Row
                variable="PTVF"
                definition="Product Tokenholder Value Flow = PTR - ED"
                unit="USD TTM"
              />
              <Row
                variable="FDV"
                definition="Fully Diluted Valuation = Max Supply x Price"
                unit="USD"
              />
              <Row
                variable="TPM"
                definition="Token Price Multiple = FDV / PTVF (only when PTVF > 0)"
                unit="x"
              />
              <Row
                variable="NTY"
                definition="Net Tokenholder Yield = PTVF / FDV"
                unit="%"
              />
              <Row
                variable="Capture Strength"
                definition="PTR / GEO — What fraction of protocol activity accrues to token holders."
                unit="%"
              />
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Classification</h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success" />
            <strong>Productive Claim:</strong>
            <span className="text-muted-foreground">
              PTVF &gt; 0, Capture Strength &gt; 30%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning" />
            <strong>Governance Optionality:</strong>
            <span className="text-muted-foreground">
              PTVF &#8776; 0
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-destructive" />
            <strong>Cashflow Negative:</strong>
            <span className="text-muted-foreground">
              PTVF &lt; 0 (emissions exceed tokenholder revenue)
            </span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Data Sources</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Metric</th>
                <th className="text-left px-3 py-2 font-medium">
                  Primary Source
                </th>
                <th className="text-left px-3 py-2 font-medium">
                  Cross-Check
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              <tr>
                <td className="px-3 py-2">GEO (Fees)</td>
                <td className="px-3 py-2">DefiLlama</td>
                <td className="px-3 py-2">Artemis (manual)</td>
              </tr>
              <tr>
                <td className="px-3 py-2">Revenue</td>
                <td className="px-3 py-2">DefiLlama</td>
                <td className="px-3 py-2">Token Terminal, Artemis</td>
              </tr>
              <tr>
                <td className="px-3 py-2">PTR</td>
                <td className="px-3 py-2">
                  Derived from Revenue + Value Accrual config
                </td>
                <td className="px-3 py-2">Blockworks Transparency</td>
              </tr>
              <tr>
                <td className="px-3 py-2">ED (Emissions)</td>
                <td className="px-3 py-2">On-Chain / Manual</td>
                <td className="px-3 py-2">CoinGecko, Token Terminal</td>
              </tr>
              <tr>
                <td className="px-3 py-2">FDV / Supply / Price</td>
                <td className="px-3 py-2">CoinGecko</td>
                <td className="px-3 py-2">On-Chain</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Data Quality Scoring</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Each token receives a Data Quality (DQ) score from 0 to 100 based on:
          GEO coverage (25 pts), PTR coverage (25 pts), ED coverage (20 pts),
          no critical discrepancies (15 pts), no warning discrepancies (15 pts).
          Discrepancy thresholds: &gt;5% yellow warning, &gt;15% red critical.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Known Caveats</h2>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>
            Treasury tokens / buybacks are sometimes excluded from circulating
            supply — documented per token.
          </li>
          <li>
            Blockworks covers fewer projects — fallback sources are used.
          </li>
          <li>
            Lido revenue: &quot;All&quot; vs &quot;Protocol&quot; — consistently
            using protocol revenue across all LSDs.
          </li>
          <li>
            Inflation / emission data is partially unreliable (e.g., SKY, LDO)
            — flagged per token.
          </li>
          <li>
            Correlation analysis requires 90+ days of history — young tokens
            (HYPE) will show results after sufficient data accumulation.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Refresh Schedule</h2>
        <p className="text-sm text-muted-foreground">
          Data refreshes daily at 08:00 Europe/Berlin via Vercel Cron.
          Historical snapshots retained for 90 days.
        </p>
      </section>
    </div>
  );
}

function Row({
  variable,
  definition,
  unit,
}: {
  variable: string;
  definition: string;
  unit: string;
}) {
  return (
    <tr>
      <td className="px-3 py-2 font-mono font-medium">{variable}</td>
      <td className="px-3 py-2 text-muted-foreground">{definition}</td>
      <td className="px-3 py-2 text-muted-foreground">{unit}</td>
    </tr>
  );
}
