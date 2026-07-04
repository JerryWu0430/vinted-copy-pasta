"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChunkControl } from "@/components/grouping/chunk-control";
import { GroupingBoard } from "@/components/grouping/grouping-board";
import { useListingStore } from "@/store/use-listing-store";

export function GroupingStage() {
  const groups = useListingStore((s) => s.groups);
  const setStage = useListingStore((s) => s.setStage);
  const goToReview = useListingStore((s) => s.goToReview);

  return (
    <div className="space-y-4">
      <ChunkControl />

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No photos to group — go back and add some.
        </p>
      ) : (
        <GroupingBoard />
      )}

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setStage("upload")}>
          <ArrowLeft /> Back
        </Button>
        <Button onClick={goToReview} disabled={groups.length === 0}>
          Generate {groups.length} listing{groups.length === 1 ? "" : "s"} <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
