"use client";

import { ArrowRight, Camera, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PhotoThumb } from "@/components/photo-thumb";
import { PhotoDropzone } from "@/components/upload/photo-dropzone";
import { useListingStore } from "@/store/use-listing-store";
import { AI_CRITICAL_SHOTS, RECOMMENDED_SHOTS } from "@/lib/vinted";

export function UploadStage() {
  const photos = useListingStore((s) => s.photos);
  const perItem = useListingStore((s) => s.perItem);
  const addPhotos = useListingStore((s) => s.addPhotos);
  const removePhoto = useListingStore((s) => s.removePhoto);
  const autoGroup = useListingStore((s) => s.autoGroup);
  const setStage = useListingStore((s) => s.setStage);

  const estItems = Math.max(1, Math.ceil(photos.length / perItem));

  const continueToGroup = () => {
    autoGroup();
    setStage("group");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <PhotoDropzone onFiles={addPhotos} />

        <div className="rounded-xl border bg-background p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Camera className="size-4 text-primary" />
            Shots to take per item
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            {RECOMMENDED_SHOTS.map((shot) => {
              const critical = (AI_CRITICAL_SHOTS as readonly string[]).includes(shot);
              return (
                <li key={shot} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                  <span className={critical ? "font-medium text-foreground" : undefined}>{shot}</span>
                  {critical && (
                    <Badge variant="secondary" className="ml-auto gap-1">
                      <Sparkles className="size-3" /> AI reads this
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Aim for 6–8 photos each. A clear brand label and composition tag let the AI read facts
            instead of guessing.
          </p>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{photos.length}</span> photo
              {photos.length === 1 ? "" : "s"} · about {estItems} item{estItems === 1 ? "" : "s"} at{" "}
              {perItem}/item
            </p>
            <Button onClick={continueToGroup} className="gap-1.5">
              Continue to grouping <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {photos.map((p) => (
              <PhotoThumb key={p.id} src={p.url} alt={p.name}>
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  aria-label="Remove photo"
                  className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 shadow-sm transition-opacity group-hover/thumb:opacity-100 hover:bg-background focus-visible:opacity-100"
                >
                  <X className="size-3.5" />
                </button>
              </PhotoThumb>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
