"use client";

import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import type { ViewKey } from "../lib/types";
import { cn } from "../lib/utils";

const NAV: { key: ViewKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "schedule", label: "Schedule", icon: CalendarDays },
  { key: "habits", label: "Habits", icon: Target },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "coach", label: "AI Coach", icon: Sparkles },
];

export function Sidebar({
  view,
  setView,
  open,
  onClose,
}: {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-foreground/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-none tracking-tight">
                Progress
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                AI productivity coach
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV.map(({ key, label, icon: Icon }) => {
            const active = view === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setView(key);
                  onClose();
                }}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-2xl border border-border bg-gradient-to-br from-primary-soft to-accent-soft p-4">
          <p className="font-display text-sm font-semibold text-foreground">
            You&apos;re on a 7-day streak
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Keep your morning meditation going strong tomorrow.
          </p>
        </div>
      </aside>
    </>
  );
}
