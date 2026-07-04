"use client";

import { Stepper } from "@/components/stepper";
import { UploadStage } from "@/components/upload/upload-stage";
import { GroupingStage } from "@/components/grouping/grouping-stage";
import { ReviewStage } from "@/components/listing/review-stage";
import { useListingStore } from "@/store/use-listing-store";

export default function Home() {
  const stage = useListingStore((s) => s.stage);

  return (
    <div>
      <div className="mb-6 max-w-2xl">
        <h1 className="font-heading text-lg font-semibold tracking-tight">
          Turn photos into Vinted listings
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload your clothing photos, group them by item, and get an AI-drafted listing for each —
          tweak anything, then copy-paste into Vinted.
        </p>
      </div>

      <Stepper />

      {stage === "upload" && <UploadStage />}
      {stage === "group" && <GroupingStage />}
      {stage === "review" && <ReviewStage />}
    </div>
  );
}
