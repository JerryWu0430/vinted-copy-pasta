"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";

interface CopyButtonProps {
  value: string;
  label?: string; // used for the toast + aria-label
  onCopied?: () => void;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  className?: string;
  children?: React.ReactNode; // shown after the icon (e.g. "Copy all")
}

export function CopyButton({
  value,
  label,
  onCopied,
  variant = "ghost",
  size = "icon-xs",
  className,
  children,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      toast.success(`Copied ${label ?? "text"}`);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={copy}
      aria-label={`Copy ${label ?? "text"}`}
    >
      {copied ? <Check /> : <Copy />}
      {children}
    </Button>
  );
}
