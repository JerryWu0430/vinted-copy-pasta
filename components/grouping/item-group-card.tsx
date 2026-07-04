"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { ArrowUpToLine, GripVertical, Scissors, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PhotoThumb } from "@/components/photo-thumb";
import { cn } from "@/lib/utils";
import type { ItemGroup, Photo } from "@/lib/types";
import { RECOMMENDED_MIN_PHOTOS } from "@/lib/vinted";
import { useListingStore } from "@/store/use-listing-store";

function IconAction({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="flex size-7 items-center justify-center rounded-md bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
    >
      {children}
    </button>
  );
}

function DraggablePhoto({ photo, groupId, index }: { photo: Photo; groupId: string; index: number }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: photo.id,
    data: { groupId, index },
  });
  const setCover = useListingStore((s) => s.setCover);
  const splitGroupAt = useListingStore((s) => s.splitGroupAt);

  return (
    <PhotoThumb src={photo.url} alt={photo.name} className={cn(isDragging && "opacity-40")}>
      {index === 0 && (
        <Badge className="absolute top-1 left-1 gap-1">
          <Star className="size-3" /> Cover
        </Badge>
      )}
      <button
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        aria-label="Drag photo to another item"
        className="absolute top-1 right-1 flex size-6 cursor-grab items-center justify-center rounded-md bg-background/85 text-foreground shadow-sm backdrop-blur active:cursor-grabbing"
      >
        <GripVertical className="size-3.5" />
      </button>
      {index !== 0 && (
        <div className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-1 opacity-0 transition-opacity group-hover/thumb:opacity-100">
          <IconAction title="Make cover" onClick={() => setCover(groupId, photo.id)}>
            <Star className="size-3.5" />
          </IconAction>
          <IconAction title="Start a new item here" onClick={() => splitGroupAt(groupId, index)}>
            <Scissors className="size-3.5" />
          </IconAction>
        </div>
      )}
    </PhotoThumb>
  );
}

export function ItemGroupCard({ group, index }: { group: ItemGroup; index: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: `group:${group.id}`, data: { groupId: group.id } });
  const photos = useListingStore((s) => s.photos);
  const mergeIntoPrevious = useListingStore((s) => s.mergeIntoPrevious);
  const removeGroup = useListingStore((s) => s.removeGroup);

  const byId = new Map(photos.map((p) => [p.id, p]));
  const items = group.photoIds.map((id) => byId.get(id)).filter((p): p is Photo => Boolean(p));
  const few = items.length < RECOMMENDED_MIN_PHOTOS;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-xl border bg-background p-3 transition-colors",
        isOver && "border-primary ring-2 ring-primary/30",
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-medium">Item {index + 1}</span>
        <Badge variant="secondary">
          {items.length} photo{items.length === 1 ? "" : "s"}
        </Badge>
        {few && (
          <Badge variant="outline" className="text-amber-600">
            Add more photos
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-1">
          {index > 0 && (
            <Button variant="ghost" size="sm" onClick={() => mergeIntoPrevious(group.id)}>
              <ArrowUpToLine /> Merge up
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => removeGroup(group.id)}
            aria-label="Delete this item"
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((p, i) => (
          <DraggablePhoto key={p.id} photo={p} groupId={group.id} index={i} />
        ))}
      </div>
    </div>
  );
}
