import { Dashboard } from "@/components/dashboard";
import type { Snapshot } from "@/lib/types";

async function getSnapshot(): Promise<Snapshot | null> {
  try {
    // In production, load from Vercel Blob
    const { loadCurrentSnapshot } = await import("@/lib/storage/blob");
    const snapshot = await loadCurrentSnapshot();
    if (snapshot) return snapshot;
  } catch {
    // Blob not available (local dev)
  }

  // Fallback: fetch live data
  try {
    const { runRefreshPipeline } = await import("@/lib/pipeline/refresh");
    return await runRefreshPipeline();
  } catch (e) {
    console.error("Failed to load data:", e);
    return null;
  }
}

export default async function HomePage() {
  const snapshot = await getSnapshot();

  if (!snapshot) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-semibold mb-4">
          F5 Crypto — TPM Dashboard
        </h1>
        <p className="text-muted-foreground mb-6">
          No data available. Run the refresh pipeline first.
        </p>
        <a
          href="/api/refresh"
          className="inline-block px-4 py-2 bg-accent text-accent-foreground rounded-md text-sm hover:opacity-90 transition-opacity"
        >
          Trigger Refresh
        </a>
      </div>
    );
  }

  return <Dashboard snapshot={snapshot} />;
}
