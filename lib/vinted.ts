// Vinted domain constants derived from research into the live listing form + help pages.
// These drive the model's allowed values, the UI pickers, and validation.

import type { ConditionLevel } from "./types";

// ── Photos ───────────────────────────────────────────────────────────────────
export const MAX_PHOTOS_PER_ITEM = 20; // Vinted's hard cap
export const DEFAULT_PHOTOS_PER_ITEM = 6; // sensible auto-group chunk size
export const RECOMMENDED_MIN_PHOTOS = 5; // listings with 5+ sell faster

/** Shots we recommend the seller take, in order. */
export const RECOMMENDED_SHOTS = [
  "Full front",
  "Full back",
  "Brand label",
  "Composition/care tag",
  "Flaw close-up",
] as const;

/** The shots the model most needs to read facts rather than guess. */
export const AI_CRITICAL_SHOTS = ["Brand label", "Composition/care tag"] as const;

// ── Condition (fixed 5-level scale, exact Vinted wording) ─────────────────────
export const CONDITIONS: { value: ConditionLevel; description: string }[] = [
  {
    value: "New with tags",
    description: "Brand-new, unused, with the original tags/labels still attached.",
  },
  {
    value: "New without tags",
    description: "Brand-new and unused, but the original tags are gone. No signs of wear.",
  },
  {
    value: "Very good",
    description: "Gently used, excellent condition, only minor imperfections.",
  },
  {
    value: "Good",
    description: "Regularly used, shows some wear but still in good shape.",
  },
  {
    value: "Satisfactory",
    description: "Well used, clear signs of wear, but still works as intended.",
  },
];

export const CONDITION_VALUES = CONDITIONS.map((c) => c.value);

// ── Colours (up to 2) ─────────────────────────────────────────────────────────
export const MAX_COLORS = 2;
export const COLORS = [
  "Black", "Grey", "White", "Cream", "Beige", "Tan", "Brown", "Khaki",
  "Burgundy", "Red", "Coral", "Pink", "Rose", "Purple", "Lilac",
  "Navy", "Blue", "Light blue", "Turquoise", "Mint", "Green", "Dark green",
  "Yellow", "Mustard", "Orange", "Apricot", "Silver", "Gold", "Multi",
] as const;

// ── Materials (up to 3) ────────────────────────────────────────────────────────
export const MAX_MATERIALS = 3;
export const MATERIALS = [
  "Cotton", "Polyester", "Viscose", "Elastane", "Wool", "Cashmere", "Acrylic",
  "Nylon", "Polyamide", "Linen", "Silk", "Leather", "Faux leather", "Suede",
  "Denim", "Fleece", "Modal", "Lyocell", "Down", "Velvet", "Corduroy",
  "Satin", "Lace", "Mesh", "Rubber",
] as const;

// ── Patterns ───────────────────────────────────────────────────────────────────
export const PATTERNS = [
  "Plain", "Striped", "Checked", "Floral", "Polka dot", "Animal print",
  "Camouflage", "Paisley", "Geometric", "Tie dye", "Colourful", "Graphic",
  "Abstract", "Embroidered",
] as const;

// ── Category tree (Gender > Group > Type) ──────────────────────────────────────
export const CATEGORY_TREE: Record<string, Record<string, string[]>> = {
  Women: {
    Clothing: [
      "Tops & t-shirts", "Shirts & blouses", "Dresses", "Jumpers & sweaters",
      "Hoodies & sweatshirts", "Jeans", "Trousers & leggings",
      "Shorts & cropped trousers", "Skirts", "Activewear", "Outerwear",
      "Jumpsuits & playsuits", "Suits & blazers", "Lingerie & nightwear",
      "Swimwear", "Maternity", "Other",
    ],
    Shoes: ["Trainers", "Heels", "Flats", "Boots", "Sandals", "Other"],
    "Bags & backpacks": ["Handbags", "Backpacks", "Totes", "Clutches", "Other"],
    Accessories: ["Hats", "Scarves", "Belts", "Gloves", "Sunglasses", "Jewellery", "Other"],
  },
  Men: {
    Clothing: [
      "T-shirts", "Shirts", "Jumpers & sweaters", "Hoodies & sweatshirts",
      "Jeans", "Trousers", "Shorts", "Activewear", "Jackets & coats",
      "Suits & blazers", "Underwear & socks", "Swimwear", "Other",
    ],
    Shoes: ["Trainers", "Boots", "Formal shoes", "Sandals", "Other"],
    Accessories: ["Hats", "Scarves", "Belts", "Watches", "Sunglasses", "Other"],
  },
  Kids: {
    Clothing: ["Tops", "Dresses", "Jumpers", "Trousers & jeans", "Outerwear", "Sets", "Sleepwear", "Other"],
    Shoes: ["Trainers", "Boots", "Sandals", "Other"],
  },
};

/** All valid leaf paths, e.g. "Women > Clothing > Dresses". */
export const CATEGORY_PATHS: string[] = Object.entries(CATEGORY_TREE).flatMap(
  ([gender, groups]) =>
    Object.entries(groups).flatMap(([group, types]) =>
      types.map((type) => `${gender} > ${group} > ${type}`),
    ),
);

export const GENDERS = Object.keys(CATEGORY_TREE);

// ── Title / description rules ──────────────────────────────────────────────────
export const TITLE_MAX_LENGTH = 100;
export const TITLE_TARGET_LENGTH = 60;
