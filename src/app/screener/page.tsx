import type { Snapshot } from "@/lib/types";
import { TokenTable } from "@/components/token-table";

async function getSnapshot(): Promise<Snapshot | null> {
  try {
    const { loadCurrentSnapshot } = await import("@/lib/storage/blob");
    return await loadCurrentSnapshot();
  } catch {
    return null;
  }
}

export default async function ScreenerPage() {
  const snapshot = await getSnapshot();

  if (!snapshot) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        No data available.{" "}
        <a href="/api/refresh" className="text-accent hover:underline">
          Trigger refresh
        </a>
      </div>
    );
  }

  const candidates = snapshot.tokens.filter(
    (t) =>
      t.metrics.ptvf !== null &&
      t.metrics.ptvf > 0 &&
      t.metrics.tpm !== null &&
      t.metrics.tpm < 30 &&
      t.metrics.captureStrength !== null &&
      t.metrics.captureStrength > 0.2
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Investment Screener</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Filter: PTVF &gt; 0 AND TPM &lt; 30 AND Capture Strength &gt; 20%.
          These are the top investment candidates based on the TPM framework.
        </p>
      </div>

      {candidates.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No tokens match the screener criteria.
        </div>
      ) : (
        <TokenTable tokens={candidates} />
      )}
    </div>
  );
}
