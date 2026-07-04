"use client";

import { create } from "zustand";
import type {
  ArrayFieldKey,
  Field,
  Item,
  ItemGroup,
  ListingDraft,
  Photo,
  ScalarFieldKey,
  Stage,
} from "@/lib/types";
import { DEFAULT_PHOTOS_PER_ITEM, MAX_PHOTOS_PER_ITEM } from "@/lib/vinted";

const uid = () => crypto.randomUUID();

interface ListingState {
  stage: Stage;
  photos: Photo[];
  groups: ItemGroup[];
  perItem: number;
  items: Item[];
  _undo: { groups: ItemGroup[]; photos: Photo[] }[];

  // stage
  setStage: (stage: Stage) => void;

  // photos
  addPhotos: (files: File[]) => void;
  removePhoto: (id: string) => void;

  // grouping
  setPerItem: (n: number) => void;
  autoGroup: () => void;
  movePhoto: (photoId: string, toGroupId: string, toIndex?: number) => void;
  splitGroupAt: (groupId: string, index: number) => void;
  mergeIntoPrevious: (groupId: string) => void;
  removeGroup: (groupId: string) => void;
  setCover: (groupId: string, photoId: string) => void;
  undo: () => void;
  canUndo: () => boolean;

  // review
  goToReview: () => void;
  setItemStatus: (id: string, status: Item["status"]) => void;
  setDraft: (id: string, draft: ListingDraft) => void;
  setItemError: (id: string, error: string) => void;
  updateScalarField: (itemId: string, key: ScalarFieldKey, value: string) => void;
  updateArrayField: (itemId: string, key: ArrayFieldKey, values: string[]) => void;
  setUnisex: (itemId: string, value: boolean) => void;

  reset: () => void;
}

export const useListingStore = create<ListingState>((set, get) => {
  const pushUndo = () =>
    set((s) => ({
      _undo: [
        ...s._undo,
        { groups: s.groups.map((g) => ({ id: g.id, photoIds: [...g.photoIds] })), photos: [...s.photos] },
      ].slice(-25),
    }));

  return {
    stage: "upload",
    photos: [],
    groups: [],
    perItem: DEFAULT_PHOTOS_PER_ITEM,
    items: [],
    _undo: [],

    setStage: (stage) => set({ stage }),

    addPhotos: (files) =>
      set((s) => ({
        photos: [
          ...s.photos,
          ...files.map((file) => ({
            id: uid(),
            file,
            url: URL.createObjectURL(file),
            name: file.name,
          })),
        ],
      })),

    removePhoto: (id) =>
      set((s) => {
        const p = s.photos.find((x) => x.id === id);
        if (p) URL.revokeObjectURL(p.url);
        return {
          photos: s.photos.filter((x) => x.id !== id),
          groups: s.groups
            .map((g) => ({ ...g, photoIds: g.photoIds.filter((pid) => pid !== id) }))
            .filter((g) => g.photoIds.length > 0),
        };
      }),

    setPerItem: (n) => set({ perItem: Math.max(1, Math.min(MAX_PHOTOS_PER_ITEM, Math.round(n) || 1)) }),

    autoGroup: () => {
      pushUndo();
      set((s) => {
        const groups: ItemGroup[] = [];
        for (let i = 0; i < s.photos.length; i += s.perItem) {
          groups.push({ id: uid(), photoIds: s.photos.slice(i, i + s.perItem).map((p) => p.id) });
        }
        return { groups };
      });
    },

    movePhoto: (photoId, toGroupId, toIndex) => {
      pushUndo();
      set((s) => {
        const groups = s.groups.map((g) => ({ ...g, photoIds: [...g.photoIds] }));
        for (const g of groups) {
          const i = g.photoIds.indexOf(photoId);
          if (i !== -1) g.photoIds.splice(i, 1);
        }
        const target = groups.find((g) => g.id === toGroupId);
        if (target) {
          const idx = toIndex ?? target.photoIds.length;
          target.photoIds.splice(Math.max(0, Math.min(idx, target.photoIds.length)), 0, photoId);
        }
        return { groups: groups.filter((g) => g.photoIds.length > 0) };
      });
    },

    splitGroupAt: (groupId, index) => {
      pushUndo();
      set((s) => {
        const groups: ItemGroup[] = [];
        for (const g of s.groups) {
          if (g.id === groupId && index > 0 && index < g.photoIds.length) {
            groups.push({ id: g.id, photoIds: g.photoIds.slice(0, index) });
            groups.push({ id: uid(), photoIds: g.photoIds.slice(index) });
          } else {
            groups.push(g);
          }
        }
        return { groups };
      });
    },

    mergeIntoPrevious: (groupId) => {
      pushUndo();
      set((s) => {
        const idx = s.groups.findIndex((g) => g.id === groupId);
        if (idx <= 0) return {};
        const groups = s.groups.map((g) => ({ ...g, photoIds: [...g.photoIds] }));
        groups[idx - 1].photoIds.push(...groups[idx].photoIds);
        groups.splice(idx, 1);
        return { groups };
      });
    },

    removeGroup: (groupId) => {
      pushUndo();
      set((s) => {
        const g = s.groups.find((x) => x.id === groupId);
        const removed = new Set(g?.photoIds ?? []);
        // Keep the underlying photos + URLs so this stays undoable; only reset() revokes.
        return {
          groups: s.groups.filter((x) => x.id !== groupId),
          photos: s.photos.filter((p) => !removed.has(p.id)),
        };
      });
    },

    setCover: (groupId, photoId) => {
      pushUndo();
      set((s) => ({
        groups: s.groups.map((g) =>
          g.id !== groupId
            ? g
            : { ...g, photoIds: [photoId, ...g.photoIds.filter((p) => p !== photoId)] },
        ),
      }));
    },

    undo: () =>
      set((s) => {
        if (s._undo.length === 0) return {};
        const prev = s._undo[s._undo.length - 1];
        return { groups: prev.groups, photos: prev.photos, _undo: s._undo.slice(0, -1) };
      }),

    canUndo: () => get()._undo.length > 0,

    goToReview: () =>
      set((s) => {
        const groups = s.groups.filter((g) => g.photoIds.length > 0);
        const byId = new Map(s.items.map((it) => [it.id, it]));
        const items: Item[] = groups.map((g) => byId.get(g.id) ?? { id: g.id, status: "idle" });
        return { items, groups, stage: "review" };
      }),

    setItemStatus: (id, status) =>
      set((s) => ({ items: s.items.map((it) => (it.id === id ? { ...it, status } : it)) })),

    setDraft: (id, draft) =>
      set((s) => ({
        items: s.items.map((it) =>
          it.id === id ? { ...it, draft, status: "done", error: undefined } : it,
        ),
      })),

    setItemError: (id, error) =>
      set((s) => ({
        items: s.items.map((it) => (it.id === id ? { ...it, status: "error", error } : it)),
      })),

    updateScalarField: (itemId, key, value) =>
      set((s) => ({
        items: s.items.map((it) => {
          if (it.id !== itemId || !it.draft) return it;
          const prev = it.draft[key] as Field<string>;
          const draft = {
            ...it.draft,
            [key]: { ...prev, value, edited: true },
          } as ListingDraft;
          return { ...it, draft };
        }),
      })),

    updateArrayField: (itemId, key, values) =>
      set((s) => ({
        items: s.items.map((it) => {
          if (it.id !== itemId || !it.draft) return it;
          const prev = it.draft[key];
          const draft = {
            ...it.draft,
            [key]: { ...prev, value: values, edited: true },
          } as ListingDraft;
          return { ...it, draft };
        }),
      })),

    setUnisex: (itemId, value) =>
      set((s) => ({
        items: s.items.map((it) =>
          it.id === itemId && it.draft ? { ...it, draft: { ...it.draft, unisex: value } } : it,
        ),
      })),

    reset: () => {
      get().photos.forEach((p) => URL.revokeObjectURL(p.url));
      set({ stage: "upload", photos: [], groups: [], perItem: DEFAULT_PHOTOS_PER_ITEM, items: [], _undo: [] });
    },
  };
});
