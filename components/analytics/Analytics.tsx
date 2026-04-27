"use client";

import { Sparkles, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../../lib/store";
import type { TaskCategory } from "../../lib/types";
import {
  addDays,
  adherence30d,
  isTaskCompletedOn,
  isTaskOnDate,
  toISO,
} from "../../lib/utils";
import { Card, CardBody, CardHeader, CardTitle } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  work: "#0d9488",
  personal: "#d97706",
  wellness: "#059669",
  learning: "#78716c",
};

export function Analytics() {
  const { tasks, habits } = useApp();

  // 30-day completion trend
  const trend = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = addDays(new Date(), -(29 - i));
      const dISO = toISO(date);
      const dayTasks = tasks.filter((t) => isTaskOnDate(t, dISO));
      const completed = dayTasks.filter((t) =>
        isTaskCompletedOn(t, dISO),
      ).length;
      const rate =
        dayTasks.length > 0
          ? Math.round((completed / dayTasks.length) * 100)
          : 0;
      return {
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        rate,
      };
    });
  }, [tasks]);

  // Category time distribution
  const categoryData = useMemo(() => {
    const totals: Record<TaskCategory, number> = {
      work: 0,
      personal: 0,
      wellness: 0,
      learning: 0,
    };
    for (let i = 0; i < 7; i++) {
      const dISO = toISO(addDays(new Date(), -i));
      tasks
        .filter((t) => isTaskOnDate(t, dISO))
        .forEach((t) => {
          totals[t.category] += t.durationMinutes;
        });
    }
    const total = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
    return (
      Object.entries(totals) as Array<[TaskCategory, number]>
    ).map(([cat, mins]) => ({
      category: cat,
      minutes: mins,
      hours: Math.round((mins / 60) * 10) / 10,
      pct: Math.round((mins / total) * 100),
    }));
  }, [tasks]);

  // Score components
  const completion7d = useMemo(() => {
    let total = 0;
    let done = 0;
    for (let i = 0; i < 7; i++) {
      const dISO = toISO(addDays(new Date(), -i));
      const dayTasks = tasks.filter((t) => isTaskOnDate(t, dISO));
      total += dayTasks.length;
      done += dayTasks.filter((t) => isTaskCompletedOn(t, dISO)).length;
    }
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [tasks]);

  const habitAdherence = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.round(
      habits.reduce((s, h) => s + adherence30d(h), 0) / habits.length,
    );
  }, [habits]);

  const consistency = Math.min(
    100,
    Math.round((trend.filter((d) => d.rate > 0).length / 30) * 100),
  );

  const timeManagement = Math.round((completion7d + consistency) / 2);

  const overall = Math.round(
    completion7d * 0.3 +
      timeManagement * 0.25 +
      habitAdherence * 0.3 +
      consistency * 0.15,
  );

  const grade =
    overall >= 90
      ? "A+"
      : overall >= 80
        ? "A"
        : overall >= 70
          ? "B"
          : overall >= 60
            ? "C"
            : "D";

  return (
    <div className="space-y-5">
      {/* Score */}
      <Card>
        <CardHeader>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Productivity report · last 30 days
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                {overall}
              </span>
              <span className="rounded-lg bg-primary-soft px-2 py-0.5 text-sm font-semibold text-primary">
                Grade {grade}
              </span>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-xl bg-success-soft px-3 py-1.5 text-sm font-medium text-success sm:flex">
            <TrendingUp className="h-4 w-4" />
            +5% vs last month
          </div>
        </CardHeader>
        <CardBody>
          <ProgressBar value={overall} />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <ScoreRow label="Task completion" value={completion7d} />
            <ScoreRow label="Time management" value={timeManagement} />
            <ScoreRow label="Habit adherence" value={habitAdherence} />
            <ScoreRow label="Consistency" value={consistency} />
          </div>
        </CardBody>
      </Card>

      {/* Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Productivity trend</CardTitle>
          <span className="text-xs text-muted-foreground">Last 30 days</span>
        </CardHeader>
        <CardBody>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend}
                margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
              >
                <CartesianGrid stroke="#e7e5e4" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  stroke="#a8a29e"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="#a8a29e"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e7e5e4",
                    fontSize: 12,
                  }}
                  formatter={(v) => [`${v}%`, "Completion"]}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      {/* Time distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Time distribution</CardTitle>
          <span className="text-xs text-muted-foreground">Last 7 days</span>
        </CardHeader>
        <CardBody>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
              >
                <CartesianGrid stroke="#e7e5e4" strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  stroke="#a8a29e"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#a8a29e"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e7e5e4",
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value} hrs`, "Hours"]}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                  {categoryData.map((d) => (
                    <Cell
                      key={d.category}
                      fill={CATEGORY_COLORS[d.category]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {categoryData.map((d) => (
              <div
                key={d.category}
                className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: CATEGORY_COLORS[d.category] }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium capitalize">
                    {d.category}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {d.hours}h · {d.pct}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Insights */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary-soft/40 via-card to-accent-soft/30">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <CardTitle>Key insights</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          <ul className="space-y-2.5 text-sm leading-relaxed text-foreground">
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              Your most productive window is 10–11 AM — schedule deep work
              there.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              Task completion drops 15% after 3 PM. Consider lighter tasks
              post-lunch.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              Habit adherence is strongest on weekdays — protect weekends with
              reminders.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              You&apos;re 12% more productive on Wednesdays. Use them for your
              hardest work.
            </li>
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <ProgressBar className="mt-1.5" value={value} />
    </div>
  );
}
