"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";
import { useRouter } from "next/navigation";
import type { TokenData } from "@/lib/types";

const SECTOR_COLORS: Record<string, string> = {
  L1: "#3b82f6",
  L2: "#6366f1",
  DEX: "#22c55e",
  "Perp DEX": "#14b8a6",
  Lending: "#f59e0b",
  LSD: "#ec4899",
  "CDP / Stable": "#8b5cf6",
  Yield: "#06b6d4",
  Oracle: "#f97316",
  Other: "#6b7280",
};

interface TPMScatterProps {
  tokens: TokenData[];
}

export function TPMScatter({ tokens }: TPMScatterProps) {
  const router = useRouter();

  const data = tokens
    .filter(
      (t) =>
        t.metrics.tpm !== null &&
        t.metrics.nty !== null &&
        t.metrics.fdv !== null
    )
    .map((t) => ({
      id: t.config.id,
      symbol: t.config.symbol,
      sector: t.config.sector,
      tpm: t.metrics.tpm!,
      nty: t.metrics.nty! * 100,
      fdv: t.metrics.fdv!,
      fill: SECTOR_COLORS[t.config.sector] ?? SECTOR_COLORS.Other,
    }));

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">
        TPM vs. NTY — Bubble Size = FDV
      </h3>
      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            type="number"
            dataKey="tpm"
            name="TPM"
            scale="log"
            domain={["auto", "auto"]}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            label={{
              value: "TPM (log scale)",
              position: "bottom",
              fill: "#94a3b8",
              fontSize: 11,
            }}
          />
          <YAxis
            type="number"
            dataKey="nty"
            name="NTY"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            label={{
              value: "NTY (%)",
              angle: -90,
              position: "insideLeft",
              fill: "#94a3b8",
              fontSize: 11,
            }}
          />
          <ZAxis
            type="number"
            dataKey="fdv"
            range={[40, 400]}
            name="FDV"
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-card border border-border rounded p-2 text-xs">
                  <div className="font-medium">
                    {d.symbol} ({d.sector})
                  </div>
                  <div>TPM: {d.tpm.toFixed(1)}x</div>
                  <div>NTY: {d.nty.toFixed(2)}%</div>
                  <div>
                    FDV: $
                    {d.fdv >= 1e9
                      ? `${(d.fdv / 1e9).toFixed(1)}B`
                      : `${(d.fdv / 1e6).toFixed(0)}M`}
                  </div>
                </div>
              );
            }}
          />
          <Scatter
            data={data}
            onClick={(entry) => {
              if (entry?.id) router.push(`/token/${entry.id}`);
            }}
            cursor="pointer"
          />
        </ScatterChart>
      </ResponsiveContainer>
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 justify-center">
        {Object.entries(SECTOR_COLORS)
          .filter(([sector]) => data.some((d) => d.sector === sector))
          .map(([sector, color]) => (
            <div key={sector} className="flex items-center gap-1 text-xs">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-muted-foreground">{sector}</span>
            </div>
          ))}
      </div>
    </div>
  );
}
