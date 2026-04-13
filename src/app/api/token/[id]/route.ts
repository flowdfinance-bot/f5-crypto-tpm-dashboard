import { NextResponse } from "next/server";
import { loadCurrentSnapshot } from "@/lib/storage/blob";
import { loadTokenHistory } from "@/lib/storage/blob";

/**
 * GET /api/token/[id]
 *
 * Returns data for a single token, including 90-day history.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const snapshot = await loadCurrentSnapshot();

  if (!snapshot) {
    return NextResponse.json(
      { error: "No data available. Run /api/refresh first." },
      { status: 404 }
    );
  }

  const token = snapshot.tokens.find((t) => t.config.id === id);
  if (!token) {
    return NextResponse.json(
      { error: `Token '${id}' not found` },
      { status: 404 }
    );
  }

  const history = await loadTokenHistory(id);

  return NextResponse.json({
    token,
    history: history?.dataPoints ?? [],
    snapshotDate: snapshot.date,
  });
}
