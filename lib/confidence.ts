import type { Field } from "./types";

/** The three honest confidence states we surface to the seller. */
export type ConfidenceState = "confirmed" | "guess" | "review";

export const STATE_META: Record<ConfidenceState, { label: string; description: string }> = {
  confirmed: {
    label: "Confirmed",
    description: "Read from a tag in a photo, or edited by you.",
  },
  guess: {
    label: "Best guess",
    description: "Inferred from the photos — worth a quick glance.",
  },
  review: {
    label: "Needs review",
    description: "Please check or complete this field before listing.",
  },
};

/**
 * Derive a field's badge state from its evidence (source/confidence/edited) and
 * whether deterministic validation flagged it. Validation wins.
 */
export function fieldState<T>(field: Field<T>, needsReview: boolean): ConfidenceState {
  if (needsReview) return "review";
  if (field.edited) return "confirmed";
  if (field.source === "label" && field.confidence !== "low") return "confirmed";
  return "guess";
}
