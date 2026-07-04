"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Stage } from "@/lib/types";
import { useListingStore } from "@/store/use-listing-store";

const STEPS: { key: Stage; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "group", label: "Group" },
  { key: "review", label: "Review & copy" },
];

export function Stepper() {
  const stage = useListingStore((s) => s.stage);
  const setStage = useListingStore((s) => s.setStage);
  const current = STEPS.findIndex((s) => s.key === stage);

  return (
    <ol className="mb-6 flex items-center gap-2">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step.key} className="flex flex-1 items-center gap-2">
            <button
              type="button"
              disabled={i > current}
              onClick={() => i < current && setStage(step.key)}
              className={cn(
                "flex items-center gap-2 rounded-full px-1 text-sm transition-colors",
                i < current && "cursor-pointer hover:text-foreground",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                  active && "bg-primary text-primary-foreground",
                  done && "bg-primary/15 text-primary",
                  !active && !done && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className="hidden font-medium sm:inline">{step.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <span className={cn("h-px flex-1", done ? "bg-primary/40" : "bg-border")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
