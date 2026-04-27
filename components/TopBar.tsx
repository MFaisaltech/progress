"use client";

import { Bell, Menu } from "lucide-react";
import type { ViewKey } from "../lib/types";

const TITLES: Record<ViewKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Your day at a glance",
  },
  schedule: {
    title: "Schedule",
    subtitle: "Plan your time, block by block",
  },
  habits: {
    title: "Habits",
    subtitle: "Small actions, compounded",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Insights from your patterns",
  },
  coach: {
    title: "AI Coach",
    subtitle: "Your personal accountability partner",
  },
};

export function TopBar({
  view,
  onMenu,
}: {
  view: ViewKey;
  onMenu: () => void;
}) {
  const { title, subtitle } = TITLES[view];
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
          {title}
        </h1>
        <p className="truncate text-xs text-muted-foreground sm:text-sm">
          {subtitle}
        </p>
      </div>

      <button
        type="button"
        className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
      </button>

      <div
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
        aria-label="Profile"
      >
        J
      </div>
    </header>
  );
}
