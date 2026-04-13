import { NextResponse } from "next/server";
import { loadCurrentSnapshot } from "@/lib/storage/blob";
import { runRefreshPipeline } from "@/lib/pipeline/refresh";
import { saveSnapshot } from "@/lib/storage/blob";

/**
 * GET /api/tokens
 *
 * Returns the current token snapshot. If no snapshot exists,
 * triggers a live refresh.
 */
export async function GET() {
  let snapshot = await loadCurrentSnapshot();

  // If no snapshot in blob, do a live fetch
  if (!snapshot) {
    snapshot = await runRefreshPipeline();
    await saveSnapshot(snapshot);
  }

  return NextResponse.json(snapshot);
}
