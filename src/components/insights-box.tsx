"use client";

import type { Insight } from "@/lib/calculations/insights";
import { cn } from "@/lib/utils";

interface InsightsBoxProps {
  insights: Insight[];
}

const TYPE_STYLES: Record<Insight["type"], string> = {
  opportunity: "border-l-green-500 bg-green-500/5",
  signal: "border-l-blue-500 bg-blue-500/5",
  warning: "border-l-yellow-500 bg-yellow-500/5",
};

const TYPE_LABELS: Record<Insight["type"], string> = {
  opportunity: "Opportunity",
  signal: "Signal",
  warning: "Warning",
};

export function InsightsBox({ insights }: InsightsBoxProps) {
  if (insights.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium mb-3">Daily Insights</h3>
      <div className="space-y-2">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={cn(
              "border-l-2 pl-3 py-1.5 rounded-r text-sm",
              TYPE_STYLES[insight.type]
            )}
          >
            <span className="text-xs font-medium text-muted-foreground mr-2">
              {TYPE_LABELS[insight.type]}
            </span>
            {insight.text}
          </div>
        ))}
      </div>
    </div>
  );
}
