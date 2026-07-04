"use client";

import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { ConfidenceBadge } from "@/components/listing/confidence-badge";
import { CopyButton } from "@/components/listing/copy-button";
import type { ConfidenceState } from "@/lib/confidence";

interface MultiSelectFieldProps {
  label: string;
  values: string[];
  options: readonly string[];
  max: number;
  state: ConfidenceState;
  reason?: string;
  onChange: (values: string[]) => void;
  onCopied?: () => void;
}

export function MultiSelectField({
  label,
  values,
  options,
  max,
  state,
  reason,
  onChange,
  onCopied,
}: MultiSelectFieldProps) {
  const remaining = options.filter((o) => !values.includes(o));
  const canAdd = values.length < max && remaining.length > 0;

  const add = (v: string) => {
    if (v && !values.includes(v) && values.length < max) onChange([...values, v]);
  };
  const remove = (v: string) => onChange(values.filter((x) => x !== v));

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <ConfidenceBadge state={state} reason={reason} />
        <span className="text-xs text-muted-foreground">
          ({values.length}/{max})
        </span>
        <div className="ml-auto">
          <CopyButton value={values.join(", ")} label={label} onCopied={onCopied} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {values.length === 0 && <span className="text-sm text-muted-foreground italic">None</span>}
        {values.map((v) => (
          <Badge key={v} variant="secondary" className="gap-1 pr-1">
            {v}
            <button
              type="button"
              onClick={() => remove(v)}
              aria-label={`Remove ${v}`}
              className="flex size-4 items-center justify-center rounded-full hover:bg-foreground/10"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        {canAdd && (
          <Select value="" onValueChange={(v) => v != null && add(String(v))}>
            <SelectTrigger size="sm" className="h-6 gap-1 text-xs">
              <Plus className="size-3" /> Add
            </SelectTrigger>
            <SelectContent>
              {remaining.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
