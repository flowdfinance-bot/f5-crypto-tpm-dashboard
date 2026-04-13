"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { TokenData } from "@/lib/types";
import { formatUSD, formatMultiple, formatPercent } from "@/lib/calculations/metrics";
import {
  cn,
  classificationColor,
  valueAccrualTagLabel,
  valueAccrualTagColor,
  coverageColor,
} from "@/lib/utils";

type SortField =
  | "symbol"
  | "sector"
  | "price"
  | "fdv"
  | "geo"
  | "ptr"
  | "ptvf"
  | "tpm"
  | "nty"
  | "captureStrength"
  | "quality";

type SortDir = "asc" | "desc";

interface TokenTableProps {
  tokens: TokenData[];
  showRevenueOnly?: boolean;
}

export function TokenTable({ tokens, showRevenueOnly = false }: TokenTableProps) {
  const [sortField, setSortField] = useState<SortField>("fdv");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [classFilter, setClassFilter] = useState<string>("all");

  const sectors = useMemo(
    () => [...new Set(tokens.map((t) => t.config.sector))].sort(),
    [tokens]
  );

  const filteredTokens = useMemo(() => {
    let list = tokens;

    if (showRevenueOnly) {
      list = list.filter(
        (t) => t.metrics.revenue !== null && t.metrics.revenue > 0
      );
    }

    if (sectorFilter !== "all") {
      list = list.filter((t) => t.config.sector === sectorFilter);
    }

    if (classFilter !== "all") {
      list = list.filter((t) => t.metrics.classification === classFilter);
    }

    return list;
  }, [tokens, showRevenueOnly, sectorFilter, classFilter]);

  const sortedTokens = useMemo(() => {
    const sorted = [...filteredTokens].sort((a, b) => {
      let aVal: number | string | null = null;
      let bVal: number | string | null = null;

      switch (sortField) {
        case "symbol":
          aVal = a.config.symbol;
          bVal = b.config.symbol;
          break;
        case "sector":
          aVal = a.config.sector;
          bVal = b.config.sector;
          break;
        case "price":
          aVal = a.metrics.price;
          bVal = b.metrics.price;
          break;
        case "fdv":
          aVal = a.metrics.fdv;
          bVal = b.metrics.fdv;
          break;
        case "geo":
          aVal = a.metrics.geo;
          bVal = b.metrics.geo;
          break;
        case "ptr":
          aVal = a.metrics.ptr;
          bVal = b.metrics.ptr;
          break;
        case "ptvf":
          aVal = a.metrics.ptvf;
          bVal = b.metrics.ptvf;
          break;
        case "tpm":
          aVal = a.metrics.tpm;
          bVal = b.metrics.tpm;
          break;
        case "nty":
          aVal = a.metrics.nty;
          bVal = b.metrics.nty;
          break;
        case "captureStrength":
          aVal = a.metrics.captureStrength;
          bVal = b.metrics.captureStrength;
          break;
        case "quality":
          aVal = a.quality.score;
          bVal = b.quality.score;
          break;
      }

      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      const diff = (aVal as number) - (bVal as number);
      return sortDir === "asc" ? diff : -diff;
    });

    return sorted;
  }, [filteredTokens, sortField, sortDir]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  function SortHeader({ field, label }: { field: SortField; label: string }) {
    const active = sortField === field;
    return (
      <th
        className="px-3 py-2 text-left text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none whitespace-nowrap"
        onClick={() => toggleSort(field)}
      >
        {label}
        {active && (
          <span className="ml-1">{sortDir === "asc" ? "\u25B2" : "\u25BC"}</span>
        )}
      </th>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="bg-card border border-border rounded-md px-3 py-1.5 text-sm text-foreground"
        >
          <option value="all">All Sectors</option>
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="bg-card border border-border rounded-md px-3 py-1.5 text-sm text-foreground"
        >
          <option value="all">All Classifications</option>
          <option value="Productive Claim">Productive Claim</option>
          <option value="Governance Optionality">Governance Optionality</option>
          <option value="Cashflow Negative">Cashflow Negative</option>
        </select>

        <div className="ml-auto text-sm text-muted-foreground">
          {sortedTokens.length} tokens
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card">
            <tr>
              <SortHeader field="symbol" label="Token" />
              <SortHeader field="sector" label="Sector" />
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">
                Value Accrual
              </th>
              <SortHeader field="price" label="Price" />
              <SortHeader field="fdv" label="FDV" />
              <SortHeader field="geo" label="GEO (Fees)" />
              <SortHeader field="ptr" label="PTR" />
              <SortHeader field="ptvf" label="PTVF" />
              <SortHeader field="tpm" label="TPM" />
              <SortHeader field="nty" label="NTY" />
              <SortHeader field="captureStrength" label="Capture" />
              <SortHeader field="quality" label="DQ" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedTokens.map((token) => (
              <tr
                key={token.config.id}
                className="table-row-hover transition-colors"
              >
                <td className="px-3 py-2.5">
                  <Link
                    href={`/token/${token.config.id}`}
                    className="font-medium text-foreground hover:text-accent transition-colors"
                  >
                    {token.config.symbol}
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {token.config.name}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-xs text-muted-foreground">
                  {token.config.sector}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={cn(
                      "inline-block px-1.5 py-0.5 text-xs rounded border",
                      valueAccrualTagColor(token.config.valueAccrualTag)
                    )}
                    title={token.config.valueAccrualDescription}
                  >
                    {valueAccrualTagLabel(token.config.valueAccrualTag)}
                  </span>
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {token.metrics.price !== null
                    ? `$${token.metrics.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
                    : "—"}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {formatUSD(token.metrics.fdv)}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {formatUSD(token.metrics.geo)}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {formatUSD(token.metrics.ptr)}
                </td>
                <td
                  className={cn(
                    "px-3 py-2.5 font-mono text-xs",
                    token.metrics.ptvf !== null && token.metrics.ptvf > 0
                      ? "text-success"
                      : token.metrics.ptvf !== null && token.metrics.ptvf < 0
                        ? "text-destructive"
                        : ""
                  )}
                >
                  {formatUSD(token.metrics.ptvf)}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {formatMultiple(token.metrics.tpm)}
                </td>
                <td
                  className={cn(
                    "px-3 py-2.5 font-mono text-xs",
                    token.metrics.nty !== null && token.metrics.nty > 0
                      ? "text-success"
                      : token.metrics.nty !== null && token.metrics.nty < 0
                        ? "text-destructive"
                        : ""
                  )}
                >
                  {formatPercent(token.metrics.nty)}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs">
                  {formatPercent(token.metrics.captureStrength)}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full",
                        token.quality.score >= 70
                          ? "bg-success"
                          : token.quality.score >= 40
                            ? "bg-warning"
                            : "bg-destructive"
                      )}
                    />
                    <span className="font-mono text-xs">
                      {token.quality.score}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mt-0.5">
                    <span
                      className={cn("text-[10px]", coverageColor(token.quality.geoStatus))}
                      title={`GEO: ${token.quality.geoStatus}`}
                    >
                      G
                    </span>
                    <span
                      className={cn("text-[10px]", coverageColor(token.quality.ptrStatus))}
                      title={`PTR: ${token.quality.ptrStatus}`}
                    >
                      P
                    </span>
                    <span
                      className={cn("text-[10px]", coverageColor(token.quality.edStatus))}
                      title={`ED: ${token.quality.edStatus}`}
                    >
                      E
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
