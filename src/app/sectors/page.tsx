import type { Snapshot } from "@/lib/types";
import { SectorHeatmap } from "@/components/charts/sector-heatmap";
import { TPMScatter } from "@/components/charts/tpm-scatter";
import { CaptureBar } from "@/components/charts/capture-bar";

async function getSnapshot(): Promise<Snapshot | null> {
  try {
    const { loadCurrentSnapshot } = await import("@/lib/storage/blob");
    return await loadCurrentSnapshot();
  } catch {
    return null;
  }
}

export default async function SectorsPage() {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Sector Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Comparative view across all sectors — median TPM, NTY, and Capture
          Strength.
        </p>
      </div>

      <SectorHeatmap tokens={snapshot.tokens} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TPMScatter tokens={snapshot.tokens} />
        <CaptureBar tokens={snapshot.tokens} />
      </div>
    </div>
  );
}
