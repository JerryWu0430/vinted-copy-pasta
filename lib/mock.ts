import type { Confidence, ConditionLevel, Field, FieldSource, ListingDraft, ParcelSize } from "./types";
import { MARKET } from "./market";

const s = MARKET.currencySymbol;

function f<T>(value: T, confidence: Confidence, source: FieldSource, note?: string): Field<T> {
  return { value, confidence, source, note };
}

// A few realistic drafts that exercise every confidence state (confirmed / guess / review).
const SAMPLES: ListingDraft[] = [
  {
    title: f("Zara Blue Floral Midi Wrap Dress Size M", "high", "inferred", "assembled from attributes"),
    categoryPath: f("Women > Clothing > Dresses", "high", "inferred", "clear garment shape"),
    brand: f("Zara", "high", "label", "read from neck label"),
    size: f("UK 10 / M", "high", "label", "read from size label"),
    condition: f<ConditionLevel>("Very good", "medium", "inferred", "no visible wear"),
    colors: f(["Blue", "Multi"], "high", "inferred"),
    materials: f(["Viscose", "Elastane"], "high", "label", "read from care label"),
    pattern: f("Floral", "high", "inferred"),
    parcelSize: f<ParcelSize>("Small", "medium", "inferred"),
    description: f(
      "Zara blue floral wrap midi dress in very good condition. Soft viscose blend with a flattering wrap fit. No flaws. [add measurements] From a smoke-free home.",
      "medium",
      "inferred",
    ),
    suggestedPrice: f(`${s}14-18`, "low", "inferred", "based on brand + condition"),
    unisex: false,
    missingShots: ["Flaw close-up"],
  },
  {
    title: f("Nike Tech Fleece Grey Joggers Mens L", "high", "inferred"),
    categoryPath: f("Men > Clothing > Activewear", "high", "inferred"),
    brand: f("Nike", "high", "label", "swoosh + printed logo"),
    size: f("L", "medium", "label", "read from waistband label"),
    condition: f<ConditionLevel>("Good", "medium", "inferred", "light wash wear"),
    colors: f(["Grey"], "high", "inferred"),
    materials: f(["Cotton", "Polyester"], "medium", "label", "read from care label"),
    pattern: f("Plain", "high", "inferred"),
    parcelSize: f<ParcelSize>("Medium", "medium", "inferred"),
    description: f(
      "Nike Tech Fleece joggers in grey, mens size L. Tapered fit with zip pockets, good used condition with light wear. [add measurements] Smoke-free home.",
      "medium",
      "inferred",
    ),
    suggestedPrice: f(`${s}20-28`, "low", "inferred"),
    unisex: false,
    missingShots: [],
  },
  {
    title: f("Cream Ribbed Knit Jumper Size S", "medium", "inferred"),
    categoryPath: f("Women > Clothing > Jumpers & sweaters", "high", "inferred"),
    brand: f("Unbranded", "low", "inferred", "no visible brand label"),
    size: f("S", "low", "inferred", "estimated from proportions"),
    condition: f<ConditionLevel>("Very good", "medium", "inferred"),
    colors: f(["Cream"], "high", "inferred"),
    materials: f([], "low", "inferred", "no composition tag visible"),
    pattern: f("Plain", "high", "inferred"),
    parcelSize: f<ParcelSize>("Medium", "medium", "inferred"),
    description: f(
      "Cream ribbed knit jumper in very good condition. Cosy relaxed fit. [add measurements] From a smoke-free home.",
      "medium",
      "inferred",
    ),
    suggestedPrice: f(`${s}8-12`, "low", "inferred"),
    unisex: false,
    missingShots: ["Brand label", "Composition/care tag"],
  },
];

let cursor = 0;

/** Return a realistic draft for offline/dev use. Rotates through the samples. */
export function mockDraft(imageCount = 6): ListingDraft {
  const base = SAMPLES[cursor % SAMPLES.length];
  cursor += 1;
  const clone: ListingDraft = JSON.parse(JSON.stringify(base));
  // Flag missing tag shots when the seller uploaded very few photos.
  if (imageCount < 5 && !clone.missingShots.includes("Composition/care tag")) {
    clone.missingShots.push("Composition/care tag");
  }
  return clone;
}
