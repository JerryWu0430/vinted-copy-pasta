"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listing/listing-card";
import { requestAnalysis } from "@/lib/analyze-client";
import { STATE_META, type ConfidenceState } from "@/lib/confidence";
import type { Photo } from "@/lib/types";
import { useListingStore } from "@/store/use-listing-store";
import { cn } from "@/lib/utils";

const LEGEND: { state: ConfidenceState; dot: string }[] = [
  { state: "confirmed", dot: "bg-emerald-500" },
  { state: "guess", dot: "bg-amber-500" },
  { state: "review", dot: "bg-red-500" },
];

export function ReviewStage() {
  const items = useListingStore((s) => s.items);
  const groups = useListingStore((s) => s.groups);
  const photos = useListingStore((s) => s.photos);
  const setStage = useListingStore((s) => s.setStage);
  const reset = useListingStore((s) => s.reset);
  const startedRef = useRef<Set<string>>(new Set());

  const photoById = new Map(photos.map((p) => [p.id, p]));
  const photosFor = (id: string): Photo[] => {
    const g = groups.find((x) => x.id === id);
    return g ? g.photoIds.map((pid) => photoById.get(pid)).filter((p): p is Photo => Boolean(p)) : [];
  };

  const analyzeOne = async (id: string) => {
    const { setItemStatus, setDraft, setItemError } = useListingStore.getState();
    setItemStatus(id, "analyzing");
    try {
      const draft = await requestAnalysis(photosFor(id));
      setDraft(id, draft);
    } catch (e) {
      setItemError(id, e instanceof Error ? e.message : "Analysis failed");
    }
  };

  useEffect(() => {
    const idle = useListingStore
      .getState()
      .items.filter((it) => it.status === "idle" && !startedRef.current.has(it.id));
    idle.forEach((it) => startedRef.current.add(it.id));

    let cursor = 0;
    const worker = async () => {
      while (cursor < idle.length) await analyzeOne(idle[cursor++].id);
    };
    void Promise.all(Array.from({ length: Math.min(4, idle.length) }, worker));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const retry = (id: string) => {
    startedRef.current.add(id);
    void analyzeOne(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" onClick={() => setStage("group")}>
          <ArrowLeft /> Back to grouping
        </Button>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {LEGEND.map(({ state, dot }) => (
            <span key={state} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", dot)} />
              {STATE_META[state].label}
            </span>
          ))}
        </div>
        <Button variant="outline" className="ml-auto" onClick={reset}>
          <RotateCcw /> Start over
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((it) => (
          <ListingCard key={it.id} item={it} photos={photosFor(it.id)} onRetry={() => retry(it.id)} />
        ))}
      </div>
    </div>
  );
}
