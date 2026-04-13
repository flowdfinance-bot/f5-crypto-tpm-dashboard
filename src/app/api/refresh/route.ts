import { NextResponse } from "next/server";
import { runRefreshPipeline } from "@/lib/pipeline/refresh";
import { saveSnapshot, updateHistory, cleanupOldSnapshots } from "@/lib/storage/blob";

/**
 * GET /api/refresh
 *
 * Daily cron endpoint (08:00 Europe/Berlin via vercel.json).
 * Fetches all data, calculates metrics, persists snapshot.
 */
export async function GET(request: Request) {
  // Verify cron authorization in production
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Run the full pipeline
    const snapshot = await runRefreshPipeline();

    // Persist to Vercel Blob
    const url = await saveSnapshot(snapshot);

    // Update 90-day rolling history
    await updateHistory(snapshot);

    // Clean up old snapshots
    const deletedCount = await cleanupOldSnapshots();

    return NextResponse.json({
      success: true,
      date: snapshot.date,
      tokenCount: snapshot.metadata.tokenCount,
      revenueGeneratingCount: snapshot.metadata.revenueGeneratingCount,
      durationMs: snapshot.metadata.durationMs,
      errors: snapshot.metadata.errors,
      snapshotUrl: url,
      cleanedUp: deletedCount,
    });
  } catch (error) {
    console.error("Refresh pipeline failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export const maxDuration = 120;
