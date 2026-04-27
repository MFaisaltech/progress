import { cn } from "../../lib/utils";

export function ProgressBar({
  value,
  className,
  tone = "primary",
}: {
  value: number;
  className?: string;
  tone?: "primary" | "accent" | "success";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === "accent"
      ? "bg-accent"
      : tone === "success"
        ? "bg-success"
        : "bg-primary";
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-muted",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all", fill)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
