"use client";

import { useState } from "react";
import type { Snapshot } from "@/lib/types";
import { generateInsights } from "@/lib/calculations/insights";
import { hasSufficientData, needsReview } from "@/lib/calculations/quality";
import { TokenTable } from "./token-table";
import { InsightsBox } from "./insights-box";
import { TPMScatter } from "./charts/tpm-scatter";
import { CaptureBar } from "./charts/capture-bar";
import { SectorHeatmap } from "./charts/sector-heatmap";

type Tab =
  | "overview"
  | "revenue"
  | "screener"
  | "needs-review"
  | "insufficient";

interface DashboardProps {
  snapshot: Snapshot;
}

export function Dashboard({ snapshot }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const allTokens = snapshot.tokens;
  const sufficientTokens = allTokens.filter((t) => hasSufficientData(t.quality));
  const insufficientTokens = allTokens.filter(
    (t) => !hasSufficientData(t.quality)
  );
  const reviewTokens = allTokens.filter((t) => needsReview(t.quality));
  const revenueTokens = allTokens.filter(
    (t) => t.metrics.revenue !== null && t.metrics.revenue > 0
  );
  const screenerTokens = sufficientTokens.filter(
    (t) =>
      t.metrics.ptvf !== null &&
      t.metrics.ptvf > 0 &&
      t.metrics.tpm !== null &&
      t.metrics.tpm < 30 &&
      t.metrics.captureStrength !== null &&
      t.metrics.captureStrength > 0.2
  );

  const insights = generateInsights(sufficientTokens);

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "overview", label: "All Tokens", count: sufficientTokens.length },
    {
      id: "revenue",
      label: "Revenue Generating",
      count: revenueTokens.length,
    },
    { id: "screener", label: "Investment Screener", count: screenerTokens.length },
    { id: "needs-review", label: "Needs Review", count: reviewTokens.length },
    {
      id: "insufficient",
      label: "Insufficient Data",
      count: insufficientTokens.length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          label="Tokens"
          value={String(allTokens.length)}
        />
        <StatCard
          label="Revenue Generating"
          value={String(revenueTokens.length)}
        />
        <StatCard
          label="Productive Claim"
          value={String(
            allTokens.filter(
              (t) => t.metrics.classification === "Productive Claim"
            ).length
          )}
        />
        <StatCard
          label="Avg DQ Score"
          value={
            allTokens.length > 0
              ? String(
                  Math.round(
                    allTokens.reduce((s, t) => s + t.quality.score, 0) /
                      allTokens.length
                  )
                )
              : "—"
          }
        />
        <StatCard
          label="Last Refresh"
          value={new Date(snapshot.metadata.refreshedAt).toLocaleDateString()}
        />
      </div>

      {/* Insights */}
      <InsightsBox insights={insights} />

      {/* Tab Navigation */}
      <div className="flex border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-xs text-muted-foreground">
              ({tab.count})
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <TokenTable tokens={sufficientTokens} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TPMScatter tokens={sufficientTokens} />
            <CaptureBar tokens={sufficientTokens} />
          </div>
          <SectorHeatmap tokens={sufficientTokens} />
        </div>
      )}

      {activeTab === "revenue" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Tokens with protocol revenue &gt; $0 TTM. Sorted by Revenue TTM by
            default.
          </p>
          <TokenTable tokens={revenueTokens} showRevenueOnly />
        </div>
      )}

      {activeTab === "screener" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Filter: PTVF &gt; 0, TPM &lt; 30, Capture Strength &gt; 20%.
            Investment candidates.
          </p>
          <TokenTable tokens={screenerTokens} />
        </div>
      )}

      {activeTab === "needs-review" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Tokens with critical data discrepancies (&gt;15% difference between
            sources).
          </p>
          {reviewTokens.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No data conflicts detected.
            </div>
          ) : (
            <TokenTable tokens={reviewTokens} />
          )}
        </div>
      )}

      {activeTab === "insufficient" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Tokens without sufficient GEO or PTR data for analysis.
          </p>
          {insufficientTokens.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              All tokens have sufficient data.
            </div>
          ) : (
            <TokenTable tokens={insufficientTokens} />
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}
