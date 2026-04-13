"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { TokenData } from "@/lib/types";

const ACCRUAL_COLORS: Record<string, string> = {
  Burn: "#f97316",
  Buyback: "#22c55e",
  Distribution: "#3b82f6",
  Treasury: "#eab308",
  "No Claim": "#ef4444",
  Unclear: "#6b7280",
};

interface CaptureBarProps {
  tokens: TokenData[];
}

export function CaptureBar({ tokens }: CaptureBarProps) {
  const data = tokens
    .filter((t) => t.metrics.captureStrength !== null)
    .map((t) => ({
      symbol: t.config.symbol,
      captureStrength: Math.round((t.metrics.captureStrength ?? 0) * 100),
      tag: t.config.valueAccrualTag,
      fill: ACCRUAL_COLORS[t.config.valueAccrualTag] ?? ACCRUAL_COLORS.Unclear,
    }))
    .sort((a, b) => b.captureStrength - a.captureStrength)
    .slice(0, 30);

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">
        Capture Strength — Top 30 (PTR / GEO)
      </h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, bottom: 5, left: 50 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <YAxis
            type="category"
            dataKey="symbol"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            width={50}
          />
          <Tooltip
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-card border border-border rounded p-2 text-xs">
                  <div className="font-medium">{d.symbol}</div>
                  <div>Capture: {d.captureStrength}%</div>
                  <div>Mechanism: {d.tag}</div>
                </div>
              );
            }}
          />
          <Bar dataKey="captureStrength" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 justify-center">
        {Object.entries(ACCRUAL_COLORS).map(([tag, color]) => (
          <div key={tag} className="flex items-center gap-1 text-xs">
            <div
              className="w-2.5 h-2.5 rounded"
              style={{ backgroundColor: color }}
            />
            <span className="text-muted-foreground">{tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
