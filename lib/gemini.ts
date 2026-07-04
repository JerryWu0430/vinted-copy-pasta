import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import type { ConditionLevel, Field, InlineImage, ListingDraft, ParcelSize } from "./types";
import { buildAnalysisPrompt } from "./prompt";
import { COLORS, CONDITION_VALUES, MATERIALS, MAX_COLORS, MAX_MATERIALS, PATTERNS } from "./vinted";

const MODEL = "gemini-2.5-flash";

// A { value, confidence, source, note } wrapper schema around a value schema.
const field = (value: object) => ({
  type: Type.OBJECT,
  properties: {
    value,
    confidence: { type: Type.STRING, enum: ["high", "medium", "low"] },
    source: { type: Type.STRING, enum: ["label", "inferred"] },
    note: { type: Type.STRING },
  },
  required: ["value", "confidence", "source"],
  propertyOrdering: ["value", "confidence", "source", "note"],
});

const DRAFT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: field({ type: Type.STRING }),
    categoryPath: field({ type: Type.STRING }),
    brand: field({ type: Type.STRING }),
    size: field({ type: Type.STRING }),
    condition: field({ type: Type.STRING, enum: [...CONDITION_VALUES] }),
    colors: field({ type: Type.ARRAY, items: { type: Type.STRING, enum: [...COLORS] } }),
    materials: field({ type: Type.ARRAY, items: { type: Type.STRING, enum: [...MATERIALS] } }),
    pattern: field({ type: Type.STRING, enum: [...PATTERNS] }),
    parcelSize: field({ type: Type.STRING, enum: ["Small", "Medium", "Large", "Custom"] }),
    description: field({ type: Type.STRING }),
    suggestedPrice: field({ type: Type.STRING }),
    unisex: { type: Type.BOOLEAN },
    missingShots: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "title", "categoryPath", "brand", "size", "condition", "colors", "materials",
    "pattern", "parcelSize", "description", "suggestedPrice", "unisex", "missingShots",
  ],
  propertyOrdering: [
    "title", "categoryPath", "brand", "size", "condition", "colors", "materials",
    "pattern", "parcelSize", "description", "suggestedPrice", "unisex", "missingShots",
  ],
};

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

const CONFIDENCES = ["high", "medium", "low"] as const;

/* eslint-disable @typescript-eslint/no-explicit-any */
function asField<T>(raw: any, fallback: T): Field<T> {
  if (!raw || typeof raw !== "object") {
    return { value: fallback, confidence: "low", source: "inferred" };
  }
  return {
    value: raw.value ?? fallback,
    confidence: CONFIDENCES.includes(raw.confidence) ? raw.confidence : "low",
    source: raw.source === "label" ? "label" : "inferred",
    note: typeof raw.note === "string" ? raw.note : undefined,
  };
}

// Defensive: the schema constrains shape, but we cap arrays and coerce anything odd.
function normalizeDraft(raw: any): ListingDraft {
  const colors = asField<string[]>(raw?.colors, []);
  const materials = asField<string[]>(raw?.materials, []);
  return {
    title: asField<string>(raw?.title, ""),
    categoryPath: asField<string>(raw?.categoryPath, ""),
    brand: asField<string>(raw?.brand, "Unbranded"),
    size: asField<string>(raw?.size, ""),
    condition: asField<ConditionLevel>(raw?.condition, "Good"),
    colors: { ...colors, value: (colors.value ?? []).slice(0, MAX_COLORS) },
    materials: { ...materials, value: (materials.value ?? []).slice(0, MAX_MATERIALS) },
    pattern: asField<string>(raw?.pattern, "Plain"),
    parcelSize: asField<ParcelSize>(raw?.parcelSize, "Small"),
    description: asField<string>(raw?.description, ""),
    suggestedPrice: asField<string>(raw?.suggestedPrice, ""),
    unisex: raw?.unisex === true,
    missingShots: Array.isArray(raw?.missingShots) ? raw.missingShots.filter((s: unknown) => typeof s === "string") : [],
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Send one item's photos to Gemini and return a structured listing draft. */
export async function analyzeItem(images: InlineImage[]): Promise<ListingDraft> {
  const ai = getClient();
  const parts = [
    { text: buildAnalysisPrompt() },
    ...images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } })),
  ];

  const res = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: DRAFT_SCHEMA,
      thinkingConfig: { thinkingBudget: 0 },
      temperature: 0.3,
      safetySettings: [
        HarmCategory.HARM_CATEGORY_HARASSMENT,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
      ].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH })),
    },
  });

  const blockReason = res.promptFeedback?.blockReason;
  if (blockReason) throw new Error(`Blocked by safety filter (${blockReason})`);

  const text = res.text;
  if (!text) {
    const finish = res.candidates?.[0]?.finishReason;
    throw new Error(`Empty response from model${finish ? ` (${finish})` : ""}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Model did not return valid JSON");
  }
  return normalizeDraft(parsed);
}
