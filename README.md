# Vinted Listing Assistant

Batch-upload your clothing photos, group them into items, and let AI draft every Vinted
field per item — with an honest confidence signal — then **copy-paste** into Vinted.
No Vinted API; copy-paste only.

## Flow

1. **Upload** — drop all your photos. A per-item checklist nudges you to shoot the two
   shots the AI reads facts from: the **brand label** and the **composition/care tag**.
2. **Group** — photos auto-chunk into items (default 6/item). Drag photos between items,
   split, merge, set a cover, undo.
3. **Review & copy** — each item gets a full draft (title, category, brand, size, condition,
   colour, material, pattern, parcel size, price, description). Every field shows a badge:
   - 🟢 **Confirmed** — read off a tag, or edited by you
   - 🟡 **Best guess** — inferred from the photos
   - 🔴 **Needs review** — validation flagged it, or it always needs you (price, brand with no
     label, `[add measurements]`)

   Edit anything inline, then copy per-field (maps 1:1 to Vinted's form) or copy the whole
   listing. A per-card counter tracks how much you've copied.

## Getting started

```bash
pnpm install
pnpm dev
```

Runs on mock data out of the box (no API key needed) — the whole flow is clickable.

## Going live with Gemini

1. Get a key at <https://aistudio.google.com/apikey> (use a **billed** key in production so
   your photos aren't used for training).
2. In `.env.local`:
   ```
   GEMINI_API_KEY=your_key_here
   USE_MOCK=0
   ```
3. Restart `pnpm dev`. Items are analysed with `gemini-2.5-flash` — one request per item,
   photos downscaled client-side, structured JSON via a response schema. ≈ <$0.005/item.

## Configuration

- **Market** (currency, sizing, parcel tiers): edit `ACTIVE_MARKET` in `lib/market.ts`
  (`UK` / `EU` / `US`).
- **Vinted vocab** (conditions, colours, materials, patterns, category tree): `lib/vinted.ts`.
- **Model + prompt**: `lib/gemini.ts`, `lib/prompt.ts`.

## Tech

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · zustand ·
@dnd-kit · @google/genai.

State is in-memory (photos held as object URLs); a refresh clears the batch.
