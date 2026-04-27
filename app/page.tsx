"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Sidebar } from "../components/Sidebar";
import { TopBar } from "../components/TopBar";
import { Dashboard } from "../components/dashboard/Dashboard";
import { Schedule } from "../components/schedule/Schedule";
import { Habits } from "../components/habits/Habits";
import { Analytics } from "../components/analytics/Analytics";
import { AICoach } from "../components/coach/AICoach";
import { AppProvider } from "../lib/store";
import type { ViewKey } from "../lib/types";

function AppShell() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        view={view}
        setView={setView}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar view={view} onMenu={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-5xl">
            {view === "dashboard" && <Dashboard setView={setView} />}
            {view === "schedule" && <Schedule />}
            {view === "habits" && <Habits />}
            {view === "analytics" && <Analytics />}
            {view === "coach" && <AICoach />}
          </div>
        </main>
      </div>
    </div>
  );
}

function LoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <Sparkles className="h-6 w-6" aria-hidden />
        </div>
        <div>
          <p className="font-display text-lg font-semibold tracking-tight">
            Progress
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Loading your workspace…
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  // Defer rendering until after client mount. The seed data uses Math.random()
  // and Date.now() at evaluation time, which would otherwise differ between
  // SSR and client hydration and blow up the entire tree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <LoadingShell />;

  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
