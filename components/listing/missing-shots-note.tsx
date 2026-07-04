import { CameraOff } from "lucide-react";

export function MissingShotsNote({ shots }: { shots: string[] }) {
  if (!shots.length) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
      <CameraOff className="mt-0.5 size-3.5 shrink-0" />
      <span>
        Missing shots: <span className="font-medium">{shots.join(", ")}</span>. Fields relying on
        these are likely guesses — double-check them.
      </span>
    </div>
  );
}
