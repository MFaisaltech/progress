"use client";

import {
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useApp } from "../../lib/store";
import {
  currentStreak,
  formatTime12h,
  isTaskCompletedOn,
  tasksOnDate,
  toISO,
} from "../../lib/utils";
import type { ViewKey } from "../../lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card, CardBody, CardHeader, CardTitle } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";

const PRIORITY_TONE = {
  critical: "danger",
  high: "accent",
  medium: "primary",
  low: "muted",
} as const;

const PRIORITY_LABEL = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
} as const;

export function Dashboard({ setView }: { setView: (v: ViewKey) => void }) {
  const { tasks, habits, toggleTaskComplete, logHabit } = useApp();
  const today = toISO(new Date());
  const todaysTasks = tasksOnDate(tasks, today);
  const completedTasks = todaysTasks.filter((t) =>
    isTaskCompletedOn(t, today),
  );
  const taskCompletionPct =
    todaysTasks.length === 0
      ? 0
      : Math.round((completedTasks.length / todaysTasks.length) * 100);

  const habitProgress = habits.map((h) => {
    const value = h.logs[today] ?? 0;
    const done = h.frequency === "daily" ? value >= h.target : value >= 1;
    return { habit: h, value, done };
  });
  const habitsDone = habitProgress.filter((h) => h.done).length;

  const overallPct = Math.round(
    ((taskCompletionPct + (habitsDone / Math.max(habits.length, 1)) * 100) /
      2) *
      1,
  );

  const longestStreakDays = Math.max(
    ...habits.map((h) => currentStreak(h)),
    0,
  );

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const dateLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section>
        <p className="text-sm text-muted-foreground">{dateLabel}</p>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {greeting}, John.
        </h2>
        <p className="mt-1 max-w-xl text-pretty text-sm text-muted-foreground">
          You have {todaysTasks.length - completedTasks.length} task
          {todaysTasks.length - completedTasks.length === 1 ? "" : "s"} left and{" "}
          {habits.length - habitsDone} habit
          {habits.length - habitsDone === 1 ? "" : "s"} to log today.
        </p>
      </section>

      {/* Today's progress */}
      <Card>
        <CardHeader>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Today&apos;s progress
            </p>
            <CardTitle className="mt-1 text-2xl">
              {overallPct}
              <span className="text-base font-normal text-muted-foreground">
                %
              </span>
            </CardTitle>
          </div>
          <Badge tone="primary">
            <Flame className="h-3 w-3" />
            {longestStreakDays} day streak
          </Badge>
        </CardHeader>
        <CardBody>
          <ProgressBar value={overallPct} />
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Tasks</p>
              <p className="mt-0.5 font-semibold">
                {completedTasks.length} of {todaysTasks.length} completed
              </p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Habits</p>
              <p className="mt-0.5 font-semibold">
                {habitsDone} of {habits.length} maintained
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* AI Coach check-in */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary-soft/60 via-card to-accent-soft/40">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                AI Coach check-in
              </p>
              <CardTitle className="mt-0.5">Alex</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-pretty leading-relaxed text-foreground">
            You&apos;re on track today. Your meditation streak just hit{" "}
            {longestStreakDays} days — that compounds. Want me to protect your
            10–11 AM focus block for the project proposal?
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => setView("coach")}>Tell me more</Button>
            <Button variant="outline" onClick={() => setView("schedule")}>
              View schedule
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Upcoming tasks */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h3 className="font-display text-lg font-semibold tracking-tight">
            Upcoming today
          </h3>
          <button
            type="button"
            onClick={() => setView("schedule")}
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </button>
        </div>

        <div className="space-y-2.5">
          {todaysTasks.length === 0 && (
            <Card>
              <CardBody className="p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Nothing on the calendar today. Carve out an intentional
                  block.
                </p>
                <Button
                  className="mt-3"
                  size="sm"
                  onClick={() => setView("schedule")}
                >
                  <Plus className="h-4 w-4" /> New task
                </Button>
              </CardBody>
            </Card>
          )}

          {todaysTasks.map((task) => {
            const completed = isTaskCompletedOn(task, today);
            return (
              <Card key={task.id} className="overflow-hidden">
                <div className="flex items-stretch">
                  <button
                    type="button"
                    onClick={() => toggleTaskComplete(task.id, today)}
                    aria-label={
                      completed ? "Mark incomplete" : "Mark complete"
                    }
                    className="flex items-center justify-center px-4 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 py-3.5 pr-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={PRIORITY_TONE[task.priority]}>
                        {PRIORITY_LABEL[task.priority]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTime12h(task.time)} · {task.durationMinutes} min
                      </span>
                    </div>
                    <p
                      className={
                        "mt-1 truncate font-medium " +
                        (completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground")
                      }
                    >
                      {task.name}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {task.category}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Habits row */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h3 className="font-display text-lg font-semibold tracking-tight">
            Active habits
          </h3>
          <button
            type="button"
            onClick={() => setView("habits")}
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {habitProgress.map(({ habit, value, done }) => {
            const streak = currentStreak(habit);
            const pct =
              habit.frequency === "daily"
                ? Math.round((value / habit.target) * 100)
                : done
                  ? 100
                  : 0;
            return (
              <Card key={habit.id} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl" aria-hidden>
                    {habit.emoji}
                  </span>
                  {streak > 0 && (
                    <span className="flex items-center gap-1 text-xs font-medium text-accent">
                      <Flame className="h-3 w-3" /> {streak}
                    </span>
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-medium">
                  {habit.name}
                </p>
                <div className="mt-3">
                  <ProgressBar value={pct} tone={done ? "success" : "primary"} />
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {habit.frequency === "daily" && habit.target > 1
                      ? `${value} / ${habit.target} ${habit.unit ?? ""}`
                      : done
                        ? "Done today"
                        : "Pending"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => logHabit(habit.id, today)}
                  disabled={done}
                  className="mt-3 w-full rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50"
                >
                  {done ? "Logged" : "+ Log"}
                </button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick stats */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Productivity score" value="84" sub="Grade A" />
        <StatCard
          label="This week"
          value="92%"
          sub="31 of 34 tasks"
          icon={<TrendingUp className="h-4 w-4 text-success" />}
        />
        <StatCard
          label="Best streak"
          value={`${longestStreakDays} days`}
          sub="Morning meditation"
          icon={<Flame className="h-4 w-4 text-accent" />}
        />
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {icon}
      </div>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>
    </Card>
  );
}
