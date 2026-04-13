"use client";

import type { TokenData, Sector } from "@/lib/types";

interface SectorHeatmapProps {
  tokens: TokenData[];
}

interface SectorStats {
  sector: Sector;
  count: number;
  medianTPM: number | null;
  medianNTY: number | null;
  medianCapture: number | null;
  totalFDV: number;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function heatColor(value: number | null, metric: "tpm" | "nty" | "capture"): string {
  if (value === null) return "bg-muted";

  if (metric === "nty") {
    // Higher NTY = greener
    if (value > 3) return "bg-green-500/40 text-green-300";
    if (value > 1) return "bg-green-500/25 text-green-400";
    if (value > 0) return "bg-green-500/10 text-green-400";
    if (value > -1) return "bg-red-500/10 text-red-400";
    return "bg-red-500/25 text-red-400";
  }

  if (metric === "tpm") {
    // Lower TPM = better (cheaper)
    if (value < 10) return "bg-green-500/40 text-green-300";
    if (value < 25) return "bg-green-500/25 text-green-400";
    if (value < 50) return "bg-yellow-500/25 text-yellow-400";
    return "bg-red-500/25 text-red-400";
  }

  // capture: higher = better
  if (value > 50) return "bg-green-500/40 text-green-300";
  if (value > 20) return "bg-green-500/25 text-green-400";
  if (value > 5) return "bg-yellow-500/25 text-yellow-400";
  return "bg-red-500/25 text-red-400";
}

export function SectorHeatmap({ tokens }: SectorHeatmapProps) {
  const sectorMap = new Map<Sector, TokenData[]>();

  for (const t of tokens) {
    if (!sectorMap.has(t.config.sector)) {
      sectorMap.set(t.config.sector, []);
    }
    sectorMap.get(t.config.sector)!.push(t);
  }

  const stats: SectorStats[] = [];

  for (const [sector, sectorTokens] of sectorMap) {
    const tpms = sectorTokens
      .map((t) => t.metrics.tpm)
      .filter((v): v is number => v !== null);
    const ntys = sectorTokens
      .map((t) => (t.metrics.nty !== null ? t.metrics.nty * 100 : null))
      .filter((v): v is number => v !== null);
    const captures = sectorTokens
      .map((t) =>
        t.metrics.captureStrength !== null
          ? t.metrics.captureStrength * 100
          : null
      )
      .filter((v): v is number => v !== null);
    const totalFDV = sectorTokens.reduce(
      (sum, t) => sum + (t.metrics.fdv ?? 0),
      0
    );

    stats.push({
      sector,
      count: sectorTokens.length,
      medianTPM: median(tpms),
      medianNTY: median(ntys),
      medianCapture: median(captures),
      totalFDV,
    });
  }

  stats.sort((a, b) => b.totalFDV - a.totalFDV);

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">Sector Heatmap</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th className="text-left px-3 py-2">Sector</th>
              <th className="text-center px-3 py-2"># Tokens</th>
              <th className="text-center px-3 py-2">Total FDV</th>
              <th className="text-center px-3 py-2">Median TPM</th>
              <th className="text-center px-3 py-2">Median NTY</th>
              <th className="text-center px-3 py-2">Median Capture</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {stats.map((s) => (
              <tr key={s.sector}>
                <td className="px-3 py-2 font-medium">{s.sector}</td>
                <td className="px-3 py-2 text-center text-muted-foreground">
                  {s.count}
                </td>
                <td className="px-3 py-2 text-center font-mono text-xs">
                  {s.totalFDV >= 1e9
                    ? `$${(s.totalFDV / 1e9).toFixed(1)}B`
                    : `$${(s.totalFDV / 1e6).toFixed(0)}M`}
                </td>
                <td
                  className={`px-3 py-2 text-center font-mono text-xs rounded ${heatColor(s.medianTPM, "tpm")}`}
                >
                  {s.medianTPM !== null ? `${s.medianTPM.toFixed(1)}x` : "—"}
                </td>
                <td
                  className={`px-3 py-2 text-center font-mono text-xs rounded ${heatColor(s.medianNTY, "nty")}`}
                >
                  {s.medianNTY !== null ? `${s.medianNTY.toFixed(2)}%` : "—"}
                </td>
                <td
                  className={`px-3 py-2 text-center font-mono text-xs rounded ${heatColor(s.medianCapture, "capture")}`}
                >
                  {s.medianCapture !== null
                    ? `${s.medianCapture.toFixed(1)}%`
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
