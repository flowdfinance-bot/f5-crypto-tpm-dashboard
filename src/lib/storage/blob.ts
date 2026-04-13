import type { Snapshot, TokenHistory, HistoricalDataPoint } from "@/lib/types";

const SNAPSHOT_PREFIX = "snapshots/";
const HISTORY_PREFIX = "history/";
const CURRENT_KEY = "current-snapshot.json";
const MAX_HISTORY_DAYS = 90;

// Dynamic import to avoid build errors when @vercel/blob isn't available
async function getBlobClient() {
  try {
    return await import("@vercel/blob");
  } catch {
    return null;
  }
}

/**
 * Read a blob by pathname using head() to get URL, then fetch content.
 */
async function readBlob(
  blob: NonNullable<Awaited<ReturnType<typeof getBlobClient>>>,
  pathname: string
): Promise<string | null> {
  try {
    const meta = await blob.head(pathname);
    const res = await fetch(meta.url);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/**
 * Save the current snapshot to Vercel Blob.
 */
export async function saveSnapshot(snapshot: Snapshot): Promise<string> {
  const blob = await getBlobClient();

  if (blob) {
    const { url } = await blob.put(CURRENT_KEY, JSON.stringify(snapshot), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
    });

    const dateKey = `${SNAPSHOT_PREFIX}${snapshot.date}.json`;
    await blob.put(dateKey, JSON.stringify(snapshot), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
    });

    return url;
  }

  console.log(
    `[DEV] Would save snapshot: ${snapshot.tokens.length} tokens, ${snapshot.date}`
  );
  return "dev://snapshot";
}

/**
 * Load the current (latest) snapshot.
 */
export async function loadCurrentSnapshot(): Promise<Snapshot | null> {
  const blob = await getBlobClient();

  if (blob) {
    const text = await readBlob(blob, CURRENT_KEY);
    if (!text) return null;
    return JSON.parse(text) as Snapshot;
  }

  return null;
}

/**
 * Update the rolling 90-day history for each token.
 */
export async function updateHistory(snapshot: Snapshot): Promise<void> {
  const blob = await getBlobClient();
  if (!blob) return;

  for (const token of snapshot.tokens) {
    const key = `${HISTORY_PREFIX}${token.config.id}.json`;

    let history: TokenHistory;
    const existing = await readBlob(blob, key);
    if (existing) {
      history = JSON.parse(existing) as TokenHistory;
    } else {
      history = {
        tokenId: token.config.id,
        symbol: token.config.symbol,
        dataPoints: [],
      };
    }

    const point: HistoricalDataPoint = {
      date: snapshot.date,
      price: token.metrics.price,
      fdv: token.metrics.fdv,
      geo: token.metrics.geo,
      ptr: token.metrics.ptr,
      ed: token.metrics.ed,
      ptvf: token.metrics.ptvf,
      tpm: token.metrics.tpm,
      nty: token.metrics.nty,
      captureStrength: token.metrics.captureStrength,
    };

    history.dataPoints = history.dataPoints.filter(
      (dp) => dp.date !== snapshot.date
    );
    history.dataPoints.push(point);

    if (history.dataPoints.length > MAX_HISTORY_DAYS) {
      history.dataPoints = history.dataPoints
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, MAX_HISTORY_DAYS);
    }

    await blob.put(key, JSON.stringify(history), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
    });
  }
}

/**
 * Load history for a specific token.
 */
export async function loadTokenHistory(
  tokenId: string
): Promise<TokenHistory | null> {
  const blob = await getBlobClient();
  if (!blob) return null;

  const key = `${HISTORY_PREFIX}${tokenId}.json`;
  const text = await readBlob(blob, key);
  if (!text) return null;
  return JSON.parse(text) as TokenHistory;
}

/**
 * Clean up snapshots older than 90 days.
 */
export async function cleanupOldSnapshots(): Promise<number> {
  const blob = await getBlobClient();
  if (!blob) return 0;

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - MAX_HISTORY_DAYS);
  const cutoffStr = cutoffDate.toISOString().split("T")[0];

  const { blobs } = await blob.list({ prefix: SNAPSHOT_PREFIX });
  let deleted = 0;

  for (const b of blobs) {
    const match = b.pathname.match(/(\d{4}-\d{2}-\d{2})\.json$/);
    if (match && match[1] < cutoffStr) {
      await blob.del(b.url);
      deleted++;
    }
  }

  return deleted;
}
