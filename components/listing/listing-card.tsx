"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PhotoThumb } from "@/components/photo-thumb";
import { EditableField } from "@/components/listing/editable-field";
import { MultiSelectField } from "@/components/listing/multi-select-field";
import { MissingShotsNote } from "@/components/listing/missing-shots-note";
import { CopyButton } from "@/components/listing/copy-button";
import { fieldState } from "@/lib/confidence";
import { validateDraft } from "@/lib/validation";
import {
  CATEGORY_PATHS,
  CONDITION_VALUES,
  COLORS,
  MATERIALS,
  MAX_COLORS,
  MAX_MATERIALS,
  PATTERNS,
  TITLE_MAX_LENGTH,
} from "@/lib/vinted";
import { MARKET } from "@/lib/market";
import type { Item, ListingDraft, Photo } from "@/lib/types";
import { useListingStore } from "@/store/use-listing-store";

const PARCEL_SIZES = MARKET.parcelTiers.map((t) => t.size);
const COPY_KEYS = [
  "title", "categoryPath", "brand", "size", "condition",
  "colors", "materials", "pattern", "parcelSize", "suggestedPrice", "description",
];

function plainText(d: ListingDraft): string {
  return [
    `Title: ${d.title.value}`,
    `Category: ${d.categoryPath.value}`,
    `Brand: ${d.brand.value}`,
    `Size: ${d.size.value}`,
    `Condition: ${d.condition.value}`,
    `Colour: ${d.colors.value.join(", ")}`,
    `Material: ${d.materials.value.join(", ")}`,
    `Pattern: ${d.pattern.value}`,
    `Parcel size: ${d.parcelSize.value}`,
    d.unisex ? "Unisex: Yes" : null,
    `Price: ${d.suggestedPrice.value}`,
    "",
    d.description.value,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function ListingCard({ item, photos, onRetry }: { item: Item; photos: Photo[]; onRetry: () => void }) {
  const updateScalarField = useListingStore((s) => s.updateScalarField);
  const updateArrayField = useListingStore((s) => s.updateArrayField);
  const setUnisex = useListingStore((s) => s.setUnisex);

  const [copied, setCopied] = useState<Set<string>>(new Set());
  const mark = (key: string) => setCopied((prev) => new Set(prev).add(key));
  const markAll = () => setCopied(new Set(COPY_KEYS));

  const draft = item.draft;
  const issues = useMemo(() => (draft ? validateDraft(draft) : {}), [draft]);

  const cover = photos[0];

  // ── Loading / error states ──────────────────────────────────────────────
  if (item.status === "idle" || item.status === "analyzing") {
    return (
      <Card className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
        <p className="text-sm">Analysing {photos.length} photo{photos.length === 1 ? "" : "s"}…</p>
      </Card>
    );
  }

  if (item.status === "error" || !draft) {
    return (
      <Card className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertTriangle className="size-6 text-destructive" />
        <p className="text-sm text-muted-foreground">{item.error ?? "Something went wrong."}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      </Card>
    );
  }

  const reason = (key: keyof typeof issues, note?: string) => issues[key] ?? note;

  // ── Loaded draft ────────────────────────────────────────────────────────
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-center gap-3 border-b bg-muted/30 p-3">
        {cover && <PhotoThumb src={cover.url} alt={draft.title.value} className="size-14 shrink-0" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{draft.title.value || "Untitled item"}</p>
          <p className="text-xs text-muted-foreground">
            {photos.length} photo{photos.length === 1 ? "" : "s"} · {copied.size}/{COPY_KEYS.length} copied
          </p>
        </div>
        <CopyButton value={plainText(draft)} label="whole listing" variant="secondary" size="sm" onCopied={markAll}>
          Copy all
        </CopyButton>
      </div>

      <div className="space-y-3 p-4">
        <MissingShotsNote shots={draft.missingShots} />

        <EditableField
          label="Title"
          value={draft.title.value}
          state={fieldState(draft.title, Boolean(issues.title))}
          reason={reason("title", draft.title.note)}
          onChange={(v) => updateScalarField(item.id, "title", v)}
          onCopied={() => mark("title")}
          charLimit={TITLE_MAX_LENGTH}
          placeholder="Brand + item + detail + size"
        />

        <EditableField
          label="Category"
          value={draft.categoryPath.value}
          state={fieldState(draft.categoryPath, Boolean(issues.categoryPath))}
          reason={reason("categoryPath", draft.categoryPath.note)}
          onChange={(v) => updateScalarField(item.id, "categoryPath", v)}
          onCopied={() => mark("categoryPath")}
          variant="select"
          options={CATEGORY_PATHS}
          placeholder="Pick a category"
        />

        <div className="grid grid-cols-2 gap-3">
          <EditableField
            label="Brand"
            value={draft.brand.value}
            state={fieldState(draft.brand, Boolean(issues.brand))}
            reason={reason("brand", draft.brand.note)}
            onChange={(v) => updateScalarField(item.id, "brand", v)}
            onCopied={() => mark("brand")}
            placeholder="Brand or Unbranded"
          />
          <EditableField
            label="Size"
            value={draft.size.value}
            state={fieldState(draft.size, Boolean(issues.size))}
            reason={reason("size", draft.size.note)}
            onChange={(v) => updateScalarField(item.id, "size", v)}
            onCopied={() => mark("size")}
            placeholder="e.g. UK 10 / M"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <EditableField
            label="Condition"
            value={draft.condition.value}
            state={fieldState(draft.condition, Boolean(issues.condition))}
            reason={reason("condition", draft.condition.note)}
            onChange={(v) => updateScalarField(item.id, "condition", v)}
            onCopied={() => mark("condition")}
            variant="select"
            options={CONDITION_VALUES}
          />
          <EditableField
            label="Parcel size"
            value={draft.parcelSize.value}
            state={fieldState(draft.parcelSize, false)}
            reason={draft.parcelSize.note}
            onChange={(v) => updateScalarField(item.id, "parcelSize", v)}
            onCopied={() => mark("parcelSize")}
            variant="select"
            options={PARCEL_SIZES}
          />
        </div>

        <MultiSelectField
          label="Colour"
          values={draft.colors.value}
          options={COLORS}
          max={MAX_COLORS}
          state={fieldState(draft.colors, Boolean(issues.colors))}
          reason={reason("colors", draft.colors.note)}
          onChange={(v) => updateArrayField(item.id, "colors", v)}
          onCopied={() => mark("colors")}
        />

        <MultiSelectField
          label="Material"
          values={draft.materials.value}
          options={MATERIALS}
          max={MAX_MATERIALS}
          state={fieldState(draft.materials, Boolean(issues.materials))}
          reason={reason("materials", draft.materials.note)}
          onChange={(v) => updateArrayField(item.id, "materials", v)}
          onCopied={() => mark("materials")}
        />

        <div className="grid grid-cols-2 gap-3">
          <EditableField
            label="Pattern"
            value={draft.pattern.value}
            state={fieldState(draft.pattern, false)}
            reason={draft.pattern.note}
            onChange={(v) => updateScalarField(item.id, "pattern", v)}
            onCopied={() => mark("pattern")}
            variant="select"
            options={PATTERNS}
          />
          <EditableField
            label={`Suggested price (${MARKET.currency})`}
            value={draft.suggestedPrice.value}
            state={fieldState(draft.suggestedPrice, Boolean(issues.suggestedPrice))}
            reason={reason("suggestedPrice", draft.suggestedPrice.note)}
            onChange={(v) => updateScalarField(item.id, "suggestedPrice", v)}
            onCopied={() => mark("suggestedPrice")}
            placeholder="Set your price"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Unisex</span>
          <Button
            variant={draft.unisex ? "secondary" : "outline"}
            size="xs"
            onClick={() => setUnisex(item.id, !draft.unisex)}
          >
            {draft.unisex ? "Yes" : "No"}
          </Button>
          {draft.unisex && <Badge variant="secondary">Shows in both catalogs</Badge>}
        </div>

        <EditableField
          label="Description"
          value={draft.description.value}
          state={fieldState(draft.description, Boolean(issues.description))}
          reason={reason("description", draft.description.note)}
          onChange={(v) => updateScalarField(item.id, "description", v)}
          onCopied={() => mark("description")}
          variant="textarea"
          placeholder="Item, colour, material, condition, flaws, fit…"
        />
      </div>
    </Card>
  );
}
