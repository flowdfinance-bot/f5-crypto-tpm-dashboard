"use client";

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { TokenData, HistoricalDataPoint } from "@/lib/types";

interface TokenDetailChartsProps {
  token: TokenData;
  history: HistoricalDataPoint[];
}

export function TokenDetailCharts({
  token,
  history,
}: TokenDetailChartsProps) {
  if (history.length < 2) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 text-center text-muted-foreground">
        <p>Historical charts require at least 2 data points.</p>
        <p className="text-xs mt-1">
          Data accumulates daily via the cron refresh.
        </p>
      </div>
    );
  }

  const sortedHistory = [...history].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <div className="space-y-6">
      {/* Chart 5: The Big Picture — 4 normalized lines */}
      <BigPictureChart data={sortedHistory} symbol={token.config.symbol} />

      {/* Chart 6: PTR vs ED Stacked Area */}
      <PTRvsEDChart data={sortedHistory} symbol={token.config.symbol} />

      {/* Chart 7: TPM Trend */}
      <TPMTrendChart data={sortedHistory} symbol={token.config.symbol} />
    </div>
  );
}

function BigPictureChart({
  data,
  symbol,
}: {
  data: HistoricalDataPoint[];
  symbol: string;
}) {
  // Normalize all values to first day = 100
  const first = data[0];
  const normalized = data.map((d) => ({
    date: d.date,
    price:
      first.price && d.price ? (d.price / first.price) * 100 : null,
    geo: first.geo && d.geo ? (d.geo / first.geo) * 100 : null,
    ptr: first.ptr && d.ptr ? (d.ptr / first.ptr) * 100 : null,
    ptvf: first.ptvf && d.ptvf ? (d.ptvf / first.ptvf) * 100 : null,
  }));

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">
        {symbol} — The Big Picture (normalized, base = 100)
      </h3>
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={normalized} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 6,
              fontSize: 11,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="Price"
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="geo"
            stroke="#22c55e"
            strokeWidth={1.5}
            dot={false}
            name="GEO"
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="ptr"
            stroke="#f59e0b"
            strokeWidth={1.5}
            dot={false}
            name="PTR"
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="ptvf"
            stroke="#ec4899"
            strokeWidth={1.5}
            dot={false}
            name="PTVF"
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function PTRvsEDChart({
  data,
  symbol,
}: {
  data: HistoricalDataPoint[];
  symbol: string;
}) {
  const chartData = data.map((d) => ({
    date: d.date,
    ptr: d.ptr ? d.ptr / 1e6 : 0,
    ed: d.ed ? -(d.ed / 1e6) : 0,
    ptvf: d.ptvf ? d.ptvf / 1e6 : null,
  }));

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">
        {symbol} — PTR vs Emissions Dilution ($M)
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 6,
              fontSize: 11,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Area
            type="monotone"
            dataKey="ptr"
            fill="#22c55e"
            fillOpacity={0.3}
            stroke="#22c55e"
            name="PTR"
          />
          <Area
            type="monotone"
            dataKey="ed"
            fill="#ef4444"
            fillOpacity={0.3}
            stroke="#ef4444"
            name="ED (neg)"
          />
          <Line
            type="monotone"
            dataKey="ptvf"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            name="PTVF"
            connectNulls
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function TPMTrendChart({
  data,
  symbol,
}: {
  data: HistoricalDataPoint[];
  symbol: string;
}) {
  const chartData = data.map((d) => ({
    date: d.date,
    tpm: d.tpm,
  }));

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">
        {symbol} — TPM Trend
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 6,
              fontSize: 11,
            }}
          />
          <Line
            type="monotone"
            dataKey="tpm"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={false}
            name="TPM"
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
