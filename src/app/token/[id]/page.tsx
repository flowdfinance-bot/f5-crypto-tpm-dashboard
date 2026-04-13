import Link from "next/link";
import { notFound } from "next/navigation";
import type { TokenData, HistoricalDataPoint } from "@/lib/types";
import { formatUSD, formatMultiple, formatPercent } from "@/lib/calculations/metrics";
import {
  classificationColor,
  valueAccrualTagLabel,
  valueAccrualTagColor,
  coverageColor,
  cn,
} from "@/lib/utils";
import { TokenDetailCharts } from "@/components/charts/token-detail-charts";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getTokenData(
  id: string
): Promise<{ token: TokenData; history: HistoricalDataPoint[] } | null> {
  try {
    const { loadCurrentSnapshot } = await import("@/lib/storage/blob");
    const snapshot = await loadCurrentSnapshot();
    if (!snapshot) return null;

    const token = snapshot.tokens.find((t) => t.config.id === id);
    if (!token) return null;

    const { loadTokenHistory } = await import("@/lib/storage/blob");
    const history = await loadTokenHistory(id);

    return { token, history: history?.dataPoints ?? [] };
  } catch {
    return null;
  }
}

export default async function TokenPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getTokenData(id);

  if (!data) notFound();

  const { token, history } = data;
  const { config, metrics, quality } = token;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Overview
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{config.symbol}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {config.symbol}{" "}
            <span className="text-muted-foreground font-normal">
              {config.name}
            </span>
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-sm text-muted-foreground">
              {config.sector}
            </span>
            <span
              className={cn(
                "inline-block px-2 py-0.5 text-xs rounded border",
                valueAccrualTagColor(config.valueAccrualTag)
              )}
            >
              {valueAccrualTagLabel(config.valueAccrualTag)}
            </span>
            {metrics.classification && (
              <span
                className={cn(
                  "text-sm font-medium",
                  classificationColor(metrics.classification)
                )}
              >
                {metrics.classification}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
            {config.valueAccrualDescription}
          </p>
        </div>

        {/* DQ Score */}
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Data Quality</div>
          <div className="text-2xl font-semibold">{quality.score}</div>
          <div className="flex gap-1 mt-1 justify-end">
            <span
              className={cn("text-xs", coverageColor(quality.geoStatus))}
              title={`GEO: ${quality.geoStatus}`}
            >
              GEO
            </span>
            <span
              className={cn("text-xs", coverageColor(quality.ptrStatus))}
              title={`PTR: ${quality.ptrStatus}`}
            >
              PTR
            </span>
            <span
              className={cn("text-xs", coverageColor(quality.edStatus))}
              title={`ED: ${quality.edStatus}`}
            >
              ED
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <MetricCard label="Price" value={metrics.price !== null ? `$${metrics.price.toLocaleString(undefined, { maximumFractionDigits: 4 })}` : "—"} />
        <MetricCard label="FDV" value={formatUSD(metrics.fdv)} />
        <MetricCard label="GEO (Fees TTM)" value={formatUSD(metrics.geo)} />
        <MetricCard label="Revenue TTM" value={formatUSD(metrics.revenue)} />
        <MetricCard label="PTR" value={formatUSD(metrics.ptr)} />
        <MetricCard label="ED" value={formatUSD(metrics.ed)} />
        <MetricCard
          label="PTVF"
          value={formatUSD(metrics.ptvf)}
          color={
            metrics.ptvf !== null
              ? metrics.ptvf > 0
                ? "text-success"
                : "text-destructive"
              : undefined
          }
        />
        <MetricCard label="TPM" value={formatMultiple(metrics.tpm)} />
        <MetricCard
          label="NTY"
          value={formatPercent(metrics.nty)}
          color={
            metrics.nty !== null
              ? metrics.nty > 0
                ? "text-success"
                : "text-destructive"
              : undefined
          }
        />
        <MetricCard label="Capture Strength" value={formatPercent(metrics.captureStrength)} />
      </div>

      {/* Source Breakdown */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="text-sm font-medium mb-3">Data Sources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-muted-foreground mb-1">
              DefiLlama Fees ({token.fees.defillama.length} protocols matched)
            </div>
            {token.fees.defillama.map((f, i) => (
              <div key={i} className="font-mono text-xs">
                {f.protocol}: {formatUSD(f.total1y)} TTM
              </div>
            ))}
            {token.fees.defillama.length === 0 && (
              <div className="text-xs text-muted-foreground">No match</div>
            )}
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">
              DefiLlama Revenue ({token.revenueData.defillama.length} protocols
              matched)
            </div>
            {token.revenueData.defillama.map((r, i) => (
              <div key={i} className="font-mono text-xs">
                {r.protocol}: {formatUSD(r.total1y)} TTM
              </div>
            ))}
            {token.revenueData.defillama.length === 0 && (
              <div className="text-xs text-muted-foreground">No match</div>
            )}
          </div>
        </div>

        {/* Discrepancies */}
        {quality.discrepancies.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-muted-foreground mb-1">
              Discrepancies
            </div>
            {quality.discrepancies.map((d, i) => (
              <div
                key={i}
                className={cn(
                  "text-xs p-2 rounded mt-1",
                  d.severity === "critical"
                    ? "bg-red-500/10 text-red-400"
                    : "bg-yellow-500/10 text-yellow-400"
                )}
              >
                {d.metric}: {d.percentDiff.toFixed(1)}% difference (
                {d.severity})
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Charts */}
      <TokenDetailCharts token={token} history={history} />
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={cn("text-sm font-semibold mt-0.5 font-mono", color)}>
        {value}
      </div>
    </div>
  );
}
