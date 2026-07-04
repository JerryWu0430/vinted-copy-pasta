import { downscaleToBase64 } from "./image";
import type { AnalyzeResponse, ListingDraft, Photo } from "./types";

/** Downscale an item's photos in the browser and ask the API for a listing draft. */
export async function requestAnalysis(photos: Photo[]): Promise<ListingDraft> {
  const images = await Promise.all(photos.map((p) => downscaleToBase64(p.file)));
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ images }),
  });
  const data = (await res.json()) as AnalyzeResponse;
  if (!res.ok || !data.draft) throw new Error(data.error || "Analysis failed");
  return data.draft;
}
