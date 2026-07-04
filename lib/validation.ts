import type { ArrayFieldKey, ListingDraft, ScalarFieldKey } from "./types";
import { CATEGORY_PATHS, CONDITION_VALUES, MAX_COLORS, MAX_MATERIALS, TITLE_MAX_LENGTH } from "./vinted";

export type FieldKey = ScalarFieldKey | ArrayFieldKey;

/**
 * Deterministic checks. A present value = that field needs review (shown as the reason).
 * Hard errors always flag; soft nudges (brand/price/measurements) clear once the seller edits.
 */
export function validateDraft(draft: ListingDraft): Partial<Record<FieldKey, string>> {
  const issues: Partial<Record<FieldKey, string>> = {};

  // Hard errors — always flagged.
  const title = draft.title.value.trim();
  if (!title) issues.title = "Title is empty";
  else if (draft.title.value.length > TITLE_MAX_LENGTH) issues.title = `Over ${TITLE_MAX_LENGTH} characters`;

  if (!CATEGORY_PATHS.includes(draft.categoryPath.value)) issues.categoryPath = "Pick a valid category";
  if (!CONDITION_VALUES.includes(draft.condition.value)) issues.condition = "Pick a condition";
  if (!draft.size.value.trim()) issues.size = "Add a size";

  if (draft.colors.value.length === 0) issues.colors = "Add at least one colour";
  else if (draft.colors.value.length > MAX_COLORS) issues.colors = `Max ${MAX_COLORS} colours`;
  if (draft.materials.value.length > MAX_MATERIALS) issues.materials = `Max ${MAX_MATERIALS} materials`;

  // Soft nudges — the seller must confirm these; clear once edited.
  const brand = draft.brand.value.trim().toLowerCase();
  if (!draft.brand.edited && (!brand || brand === "unbranded" || brand === "unknown")) {
    issues.brand = "Confirm the brand (no label read)";
  }
  if (!draft.suggestedPrice.edited) {
    issues.suggestedPrice = /\d/.test(draft.suggestedPrice.value) ? "Set your final price" : "Add a price";
  }
  if (!draft.description.edited && /\[add measurements\]/i.test(draft.description.value)) {
    issues.description = "Add measurements";
  }

  return issues;
}
