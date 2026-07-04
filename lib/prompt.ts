import { MARKET } from "./market";
import {
  CATEGORY_PATHS,
  MAX_COLORS,
  MAX_MATERIALS,
  RECOMMENDED_SHOTS,
  TITLE_MAX_LENGTH,
  TITLE_TARGET_LENGTH,
} from "./vinted";

/** The instruction text sent alongside an item's photos. */
export function buildAnalysisPrompt(): string {
  return `You are an expert Vinted reseller assistant for the ${MARKET.label} (${MARKET.currency}) market.
The images provided are ALL photos of ONE single clothing item. Produce a complete Vinted listing draft.

For EVERY field, return an object { value, confidence: "high"|"medium"|"low", source: "label"|"inferred", note }:
- source = "label" ONLY if you actually read the value off a visible tag/label (brand tag, care/composition label, size label, price tag). Otherwise source = "inferred".
- If a fact is not visible, still give your best guess but set source = "inferred" and lower the confidence.
- NEVER invent a brand. If there is no visible brand, logo, or label, set brand.value to "Unbranded".
- note = a short reason, e.g. "read from care label" or "inferred from garment shape".

Field rules:
- title: max ${TITLE_MAX_LENGTH} chars, aim ~${TITLE_TARGET_LENGTH}. Formula: Brand + item type + key detail (colour/style/material) + size. No ALL CAPS, no unrelated brand names.
- categoryPath: choose EXACTLY ONE of these, copied verbatim:
${CATEGORY_PATHS.join("\n")}
- brand: the brand name, or "Unbranded".
- size: ${MARKET.sizeGuidance}
- condition: choose the honest level; when unsure pick the lower one.
- colors: up to ${MAX_COLORS}, primary colour first.
- materials: up to ${MAX_MATERIALS}, read from the composition/care label when visible.
- pattern: the dominant pattern.
- parcelSize: infer from the garment type and bulk.
- suggestedPrice: a realistic ${MARKET.currency} range as a string, e.g. "${MARKET.currencySymbol}12-18". This is only a suggestion — keep confidence low unless certain.
- description: 2-5 sentences covering item + brand + colour + material + condition + any visible flaws + fit. Include the literal placeholder "[add measurements]" for the seller. Natural language, no HTML, minimal emoji.
- unisex: true only if the garment genuinely suits any gender.
- missingShots: from this list ${JSON.stringify([...RECOMMENDED_SHOTS])}, return the shots you CANNOT see among the photos — especially a brand label and a composition/care tag. This tells the seller which fields to double-check.

Be accurate and honest. Do not fabricate measurements or precise prices.`;
}
