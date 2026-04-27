import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "default" | "primary" | "accent" | "success" | "danger" | "muted";

const toneClasses: Record<Tone, string> = {
  default: "bg-muted text-foreground",
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  danger: "bg-red-100 text-red-700",
  muted: "bg-muted text-muted-foreground",
};

export function Badge({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
