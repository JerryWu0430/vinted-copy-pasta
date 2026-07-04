"use client";

import { Minus, Plus, Undo2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListingStore } from "@/store/use-listing-store";

export function ChunkControl() {
  const perItem = useListingStore((s) => s.perItem);
  const setPerItem = useListingStore((s) => s.setPerItem);
  const autoGroup = useListingStore((s) => s.autoGroup);
  const undo = useListingStore((s) => s.undo);
  const undoCount = useListingStore((s) => s._undo.length);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-background p-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Photos per item</span>
        <div className="flex items-center rounded-lg border">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setPerItem(perItem - 1)}
            aria-label="Fewer photos per item"
          >
            <Minus />
          </Button>
          <span className="w-8 text-center text-sm font-medium tabular-nums">{perItem}</span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setPerItem(perItem + 1)}
            aria-label="More photos per item"
          >
            <Plus />
          </Button>
        </div>
      </div>

      <Button variant="secondary" size="sm" onClick={autoGroup}>
        <Wand2 /> Re-group evenly
      </Button>
      <Button variant="ghost" size="sm" onClick={undo} disabled={undoCount === 0}>
        <Undo2 /> Undo
      </Button>

      <p className="ml-auto hidden text-xs text-muted-foreground sm:block">
        Drag photos between items · split · merge · set cover
      </p>
    </div>
  );
}
