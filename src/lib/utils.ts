import type { Classification, ValueAccrualTag, DataCoverage } from "@/lib/types";

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function classificationColor(c: Classification | null): string {
  switch (c) {
    case "Productive Claim":
      return "text-success";
    case "Governance Optionality":
      return "text-warning";
    case "Cashflow Negative":
      return "text-destructive";
    default:
      return "text-muted-foreground";
  }
}

export function classificationEmoji(c: Classification | null): string {
  switch (c) {
    case "Productive Claim":
      return "";
    case "Governance Optionality":
      return "";
    case "Cashflow Negative":
      return "";
    default:
      return "";
  }
}

export function valueAccrualTagLabel(tag: ValueAccrualTag): string {
  switch (tag) {
    case "Burn":
      return "Burn";
    case "Buyback":
      return "Buyback";
    case "Distribution":
      return "Distribution";
    case "Treasury":
      return "Treasury";
    case "No Claim":
      return "No Claim";
    case "Unclear":
      return "Unclear";
  }
}

export function valueAccrualTagColor(tag: ValueAccrualTag): string {
  switch (tag) {
    case "Burn":
      return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    case "Buyback":
      return "bg-green-500/20 text-green-400 border-green-500/30";
    case "Distribution":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "Treasury":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "No Claim":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    case "Unclear":
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  }
}

export function coverageIcon(status: DataCoverage): string {
  switch (status) {
    case "available":
      return "check";
    case "partial":
      return "warning";
    case "missing":
      return "x";
  }
}

export function coverageColor(status: DataCoverage): string {
  switch (status) {
    case "available":
      return "text-success";
    case "partial":
      return "text-warning";
    case "missing":
      return "text-destructive";
  }
}
