"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ConfidenceState } from "@/lib/confidence";
import { ConfidenceBadge } from "@/components/listing/confidence-badge";
import { CopyButton } from "@/components/listing/copy-button";

interface EditableFieldProps {
  label: string;
  value: string;
  state: ConfidenceState;
  reason?: string;
  onChange: (v: string) => void;
  onCopied?: () => void;
  variant?: "text" | "textarea" | "select";
  options?: readonly string[];
  placeholder?: string;
  charLimit?: number;
}

export function EditableField({
  label,
  value,
  state,
  reason,
  onChange,
  onCopied,
  variant = "text",
  options = [],
  placeholder,
  charLimit,
}: EditableFieldProps) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(value);

  const start = () => {
    setLocal(value);
    setEditing(true);
  };
  const commit = () => {
    onChange(local.trim());
    setEditing(false);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <ConfidenceBadge state={state} reason={reason} />
        <div className="ml-auto flex items-center gap-0.5">
          {variant !== "select" && !editing && (
            <Button variant="ghost" size="icon-xs" onClick={start} aria-label={`Edit ${label}`}>
              <Pencil />
            </Button>
          )}
          <CopyButton value={value} label={label} onCopied={onCopied} />
        </div>
      </div>

      {variant === "select" ? (
        <Select value={value} onValueChange={(v) => v != null && onChange(String(v))}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : editing ? (
        <div className="space-y-1.5">
          {variant === "textarea" ? (
            <Textarea
              autoFocus
              rows={5}
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              className="text-sm"
            />
          ) : (
            <Input
              autoFocus
              value={local}
              placeholder={placeholder}
              onChange={(e) => setLocal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commit();
                } else if (e.key === "Escape") {
                  setEditing(false);
                }
              }}
              className="text-sm"
            />
          )}
          <div className="flex items-center gap-1">
            <Button size="sm" onClick={commit}>
              <Check /> Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              <X /> Cancel
            </Button>
            {charLimit ? (
              <span
                className={cn(
                  "ml-auto text-xs tabular-nums",
                  local.length > charLimit ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {local.length}/{charLimit}
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <p
          onClick={start}
          className={cn(
            "cursor-text rounded-md px-2 py-1.5 text-sm whitespace-pre-wrap hover:bg-muted/60",
            !value && "text-muted-foreground italic",
          )}
        >
          {value || placeholder || "—"}
        </p>
      )}
    </div>
  );
}
