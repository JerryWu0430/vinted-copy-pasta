"use client";

import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { STATE_META, type ConfidenceState } from "@/lib/confidence";

const STYLES: Record<ConfidenceState, string> = {
  confirmed: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  guess: "bg-amber-500/15 text-amber-700 dark:text-amber-500",
  review: "bg-red-500/12 text-red-700 dark:text-red-400",
};

const ICONS: Record<ConfidenceState, typeof CheckCircle2> = {
  confirmed: CheckCircle2,
  guess: HelpCircle,
  review: AlertTriangle,
};

export function ConfidenceBadge({ state, reason }: { state: ConfidenceState; reason?: string }) {
  const Icon = ICONS[state];
  const meta = STATE_META[state];
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Badge variant="outline" className={cn("cursor-help gap-1 border-transparent", STYLES[state])}>
            <Icon className="size-3" />
            {meta.label}
          </Badge>
        }
      />
      <TooltipContent>{reason || meta.description}</TooltipContent>
    </Tooltip>
  );
}
