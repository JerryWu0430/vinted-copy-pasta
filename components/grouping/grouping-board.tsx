"use client";

import { useState } from "react";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { PhotoThumb } from "@/components/photo-thumb";
import { ItemGroupCard } from "@/components/grouping/item-group-card";
import { useListingStore } from "@/store/use-listing-store";

export function GroupingBoard() {
  const groups = useListingStore((s) => s.groups);
  const photos = useListingStore((s) => s.photos);
  const movePhoto = useListingStore((s) => s.movePhoto);
  const [activeId, setActiveId] = useState<string | null>(null);

  const byId = new Map(photos.map((p) => [p.id, p]));
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const photoId = String(active.id);

    let targetGroupId: string | undefined;
    let targetIndex: number | undefined;
    if (typeof over.id === "string" && over.id.startsWith("group:")) {
      targetGroupId = over.id.slice("group:".length); // dropped on the item container → append
    } else {
      const data = over.data.current as { groupId?: string; index?: number } | undefined;
      targetGroupId = data?.groupId;
      targetIndex = data?.index;
    }
    if (targetGroupId) movePhoto(photoId, targetGroupId, targetIndex);
  };

  const active = activeId ? byId.get(activeId) : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e: DragStartEvent) => setActiveId(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((g, i) => (
          <ItemGroupCard key={g.id} group={g} index={i} />
        ))}
      </div>
      <DragOverlay>
        {active ? (
          <PhotoThumb src={active.url} alt="" className="w-24 shadow-lg ring-2 ring-primary" />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
