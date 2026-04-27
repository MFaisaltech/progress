"use client";

import { Flame, Minus, Plus } from "lucide-react";
import { useApp } from "../../lib/store";
import type { Habit } from "../../lib/types";
import {
  addDays,
  adherence30d,
  cn,
  currentStreak,
  longestStreak,
  toISO,
} from "../../lib/utils";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";

export function Habits() {
  const { habits, logHabit, resetHabitDay } = useApp();
  const today = toISO(new Date());

  const overallScore = Math.round(
    habits.reduce((sum, h) => sum + adherence30d(h), 0) /
      Math.max(habits.length, 1),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Overall habit score
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tracking-tight">
              {overallScore}
            </span>
            <span className="text-sm text-muted-foreground">/ 100</span>
          </div>
        </div>
        <Button>
          <Plus className="h-4 w-4" /> New habit
        </Button>
      </div>

      <div className="space-y-3">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            today={today}
            onLog={(inc) => logHabit(habit.id, today, inc)}
            onReset={() => resetHabitDay(habit.id, today)}
          />
        ))}
      </div>
    </div>
  );
}

function HabitCard({
  habit,
  today,
  onLog,
  onReset,
}: {
  habit: Habit;
  today: string;
  onLog: (increment?: number) => void;
  onReset: () => void;
}) {
  const value = habit.logs[today] ?? 0;
  const completed =
    habit.frequency === "daily" ? value >= habit.target : value >= 1;
  const streak = currentStreak(habit);
  const longest = longestStreak(habit);
  const adherence = adherence30d(habit);

  // Last 7 days strip
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), -(6 - i));
    const key = toISO(d);
    const v = habit.logs[key] ?? 0;
    const done =
      habit.frequency === "daily" ? v >= habit.target : v >= 1;
    return {
      key,
      label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      done,
      isToday: key === today,
    };
  });

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start gap-4">
        <div
          className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-2xl"
          aria-hidden
        >
          {habit.emoji}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight">
                {habit.name}
              </h3>
              <p className="text-xs capitalize text-muted-foreground">
                {habit.category} ·{" "}
                {habit.frequency === "daily"
                  ? `Daily${habit.target > 1 ? ` · ${habit.target} ${habit.unit ?? ""}` : ""}`
                  : `${habit.target}× per week`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-sm font-semibold text-accent">
                <Flame className="h-4 w-4" />
                {streak} day{streak === 1 ? "" : "s"}
              </span>
              <span className="text-xs text-muted-foreground">
                Best: {longest}
              </span>
            </div>
          </div>

          {/* 7-day strip */}
          <div className="mt-3 flex items-center gap-1.5">
            {last7.map((d) => (
              <div
                key={d.key}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    "flex h-7 w-full max-w-[2rem] items-center justify-center rounded-md text-xs font-semibold",
                    d.done
                      ? "bg-success-soft text-success"
                      : d.isToday
                        ? "border border-dashed border-primary text-primary"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {d.done ? "✓" : d.isToday ? "•" : ""}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {d.label}
                </span>
              </div>
            ))}
          </div>

          {/* Today progress (counted habits) */}
          {habit.frequency === "daily" && habit.target > 1 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Today: {value} / {habit.target} {habit.unit}
                </span>
                <span>{Math.round((value / habit.target) * 100)}%</span>
              </div>
              <ProgressBar
                className="mt-1.5"
                value={Math.round((value / habit.target) * 100)}
                tone={completed ? "success" : "primary"}
              />
            </div>
          )}

          {/* 30-day adherence */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>30-day adherence</span>
              <span className="font-medium text-foreground">{adherence}%</span>
            </div>
            <ProgressBar
              className="mt-1.5"
              value={adherence}
              tone="primary"
            />
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {habit.frequency === "daily" && habit.target > 1 ? (
              <>
                <Button size="sm" onClick={() => onLog(1)} disabled={completed}>
                  <Plus className="h-4 w-4" />
                  Log {habit.unit ?? "one"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onLog(-1)}
                  disabled={value === 0}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={() => (completed ? onReset() : onLog(1))}
                variant={completed ? "outline" : "primary"}
              >
                {completed ? "Mark incomplete" : "Mark complete"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
