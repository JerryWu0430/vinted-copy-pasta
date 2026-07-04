import type { InlineImage } from "./types";

/**
 * Downscale an image file in the browser and return base64 JPEG (no data-URL prefix).
 * Keeps requests small (token cost + the 20MB inline cap) without losing tag legibility.
 */
export async function downscaleToBase64(
  file: File,
  maxDim = 1024,
  quality = 0.8,
): Promise<InlineImage> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return { mimeType: "image/jpeg", data: dataUrl.split(",")[1] ?? "" };
}
