import { cn } from "@/lib/utils";

interface PhotoThumbProps {
  src: string;
  alt: string;
  className?: string;
  /** Overlaid controls (remove button, actions, cover badge, etc.). */
  children?: React.ReactNode;
}

/** Square image thumbnail with an optional overlay. Uses <img> because sources are blob: URLs. */
export function PhotoThumb({ src, alt, className, children }: PhotoThumbProps) {
  return (
    <div
      className={cn(
        "group/thumb relative aspect-square overflow-hidden rounded-lg border bg-muted",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="size-full object-cover" draggable={false} />
      {children}
    </div>
  );
}
