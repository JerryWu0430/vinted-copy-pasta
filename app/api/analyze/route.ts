import { NextResponse } from "next/server";
import { analyzeItem } from "@/lib/gemini";
import { mockDraft } from "@/lib/mock";
import type { AnalyzeResponse, InlineImage } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Analyse one item's photos → structured Vinted listing draft. */
export async function POST(req: Request): Promise<NextResponse<AnalyzeResponse>> {
  let images: InlineImage[] = [];
  try {
    const body = (await req.json()) as { images?: InlineImage[] };
    images = body.images ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const useMock = process.env.USE_MOCK === "1" || !process.env.GEMINI_API_KEY;

  try {
    if (useMock) {
      await new Promise((r) => setTimeout(r, 600)); // simulate latency
      return NextResponse.json({ draft: mockDraft(images.length) });
    }
    if (images.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 });
    }
    const draft = await analyzeItem(images);
    return NextResponse.json({ draft });
  } catch (e) {
    const error = e instanceof Error ? e.message : "Analysis failed";
    return NextResponse.json({ error }, { status: 500 });
  }
}
