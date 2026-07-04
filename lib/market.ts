// Market configuration. Switch markets by changing `ACTIVE_MARKET` below — everything
// downstream (currency, parcel tiers, the size guidance sent to the model) reads from here.

import type { ParcelSize } from "./types";

export interface ParcelTier {
  size: ParcelSize;
  label: string;
  guide: string; // human hint shown in the UI + used in the prompt
}

export interface MarketConfig {
  code: "UK" | "EU" | "US";
  label: string;
  currency: string; // ISO code, e.g. "GBP"
  currencySymbol: string; // "£"
  locale: string; // "en-GB"
  parcelTiers: ParcelTier[];
  sizeGuidance: string; // fed to the extraction prompt
}

const PARCEL_TIERS: ParcelTier[] = [
  { size: "Small", label: "Small", guide: "Light single garment — t-shirt, top, accessory (~under 1kg)" },
  { size: "Medium", label: "Medium", guide: "Jeans, jumper, dress (~up to 2kg)" },
  { size: "Large", label: "Large", guide: "Bulky/heavy — coat, boots, thick knit" },
  { size: "Custom", label: "Custom", guide: "Oversized or very heavy — set your own" },
];

export const MARKETS: Record<string, MarketConfig> = {
  UK: {
    code: "UK",
    label: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    locale: "en-GB",
    parcelTiers: PARCEL_TIERS,
    sizeGuidance:
      'Use UK sizing first with the letter equivalent, e.g. "UK 10 / M", "UK 12 / L". ' +
      'Jeans as waist x length, e.g. "W32 L34". Shoes as UK shoe size. Use "One size" where applicable. ' +
      "Only trust a size read from a size label; otherwise mark it inferred with low confidence.",
  },
  EU: {
    code: "EU",
    label: "Europe",
    currency: "EUR",
    currencySymbol: "€",
    locale: "en-IE",
    parcelTiers: PARCEL_TIERS,
    sizeGuidance:
      'Use EU sizing first with the letter equivalent, e.g. "EU 38 / M", "EU 40 / L". ' +
      'Jeans as waist x length, e.g. "W32 L34". Shoes as EU shoe size. Use "One size" where applicable.',
  },
  US: {
    code: "US",
    label: "United States",
    currency: "USD",
    currencySymbol: "$",
    locale: "en-US",
    parcelTiers: PARCEL_TIERS,
    sizeGuidance:
      'Use US sizing first with the letter equivalent, e.g. "US 6 / M", "US 8 / L". ' +
      'Jeans as waist x length, e.g. "W32 L34". Shoes as US shoe size. Use "One size" where applicable.',
  },
};

// Change this to "EU" or "US" to switch markets.
export const ACTIVE_MARKET = "UK";

export const MARKET: MarketConfig = MARKETS[ACTIVE_MARKET];
