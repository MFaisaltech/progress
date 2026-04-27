"use client";

import { useState } from "react";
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

export default function Page() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
