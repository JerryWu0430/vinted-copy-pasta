// Core domain types for the Vinted listing assistant.

export type Stage = "upload" | "group" | "review";

export interface Photo {
  id: string;
  file: File;
  url: string; // object URL for preview
  name: string;
}

/** A group of photos that together represent one clothing item. photoIds[0] is the cover. */
export interface ItemGroup {
  id: string;
  photoIds: string[];
}

export type Confidence = "high" | "medium" | "low";

/** Whether a value was read off a visible tag/label ("label") or visually inferred ("inferred"). */
export type FieldSource = "label" | "inferred";

/** An AI-drafted field, carrying its own confidence signal. */
export interface Field<T> {
  value: T;
  confidence: Confidence;
  source: FieldSource;
  note?: string; // short evidence, e.g. "read from care label"
  edited?: boolean; // true once the user has changed/confirmed it
}

export type ConditionLevel =
  | "New with tags"
  | "New without tags"
  | "Very good"
  | "Good"
  | "Satisfactory";

export type ParcelSize = "Small" | "Medium" | "Large" | "Custom";

/** The full set of Vinted fields we draft for one item. */
export interface ListingDraft {
  title: Field<string>; // Brand + Type + Key detail + Size, aim <=60 chars
  categoryPath: Field<string>; // "Women > Clothing > Dresses"
  brand: Field<string>; // "Unbranded" when no visible label — never invented
  size: Field<string>;
  condition: Field<ConditionLevel>;
  colors: Field<string[]>; // up to 2
  materials: Field<string[]>; // up to 3
  pattern: Field<string>;
  parcelSize: Field<ParcelSize>;
  description: Field<string>; // colour + material + condition + flaws + fit; leaves a [measurements] placeholder
  suggestedPrice: Field<string>; // estimate/range only — the seller sets the final price
  unisex: boolean;
  missingShots: string[]; // recommended shots the seller did not provide, e.g. ["composition tag"]
}

/** Every editable single-value field key on a ListingDraft (excludes arrays + non-Field members). */
export type ScalarFieldKey =
  | "title"
  | "categoryPath"
  | "brand"
  | "size"
  | "condition"
  | "pattern"
  | "parcelSize"
  | "description"
  | "suggestedPrice";

/** Array-valued field keys. */
export type ArrayFieldKey = "colors" | "materials";

export type ItemStatus = "idle" | "analyzing" | "done" | "error";

/** An item = one group of photos plus its generated listing + status. */
export interface Item {
  id: string; // matches ItemGroup.id
  status: ItemStatus;
  draft?: ListingDraft;
  error?: string;
}

/** A downscaled image ready to send to the model (base64, no data-URL prefix). */
export interface InlineImage {
  mimeType: string;
  data: string;
}

/** Shape returned by the /api/analyze route. */
export interface AnalyzeResponse {
  draft?: ListingDraft;
  error?: string;
}
