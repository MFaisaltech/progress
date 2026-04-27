"use client";

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "../../lib/store";
import type { Task } from "../../lib/types";
import {
  addDays,
  cn,
  formatHourLabel,
  formatTime12h,
  isTaskCompletedOn,
  startOfWeek,
  tasksOnDate,
  toISO,
} from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TaskFormModal } from "./TaskFormModal";

type ScheduleView = "day" | "week" | "month";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7am–8pm

const CATEGORY_DOT: Record<Task["category"], string> = {
  work: "bg-primary",
  personal: "bg-accent",
  wellness: "bg-success",
  learning: "bg-stone-500",
};

const PRIORITY_TONE = {
  critical: "danger",
  high: "accent",
  medium: "primary",
  low: "muted",
} as const;

export function Schedule() {
  const { tasks, toggleTaskComplete, deleteTask } = useApp();
  const [view, setView] = useState<ScheduleView>("day");
  const [cursor, setCursor] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [prefillDate, setPrefillDate] = useState<string | undefined>();

  const navigate = (dir: number) => {
    const next = new Date(cursor);
    if (view === "day") next.setDate(next.getDate() + dir);
    else if (view === "week") next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursor(next);
  };

  const headerLabel = useMemo(() => {
    if (view === "day") {
      return cursor.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    if (view === "week") {
      const start = startOfWeek(cursor);
      const end = addDays(start, 6);
      const sameMonth = start.getMonth() === end.getMonth();
      const startStr = start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const endStr = end.toLocaleDateString("en-US", {
        month: sameMonth ? undefined : "short",
        day: "numeric",
        year: "numeric",
      });
      return `${startStr} – ${endStr}`;
    }
    return cursor.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [view, cursor]);

  const openNewTask = (dateISO?: string) => {
    setPrefillDate(dateISO);
    setShowForm(true);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          {(["day", "week", "month"] as ScheduleView[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={cn(
                "rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                view === v
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[12rem] text-center text-sm font-medium">
            {headerLabel}
          </span>
          <Button variant="outline" size="sm" onClick={() => navigate(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCursor(new Date())}
          >
            Today
          </Button>
        </div>

        <Button onClick={() => openNewTask()}>
          <Plus className="h-4 w-4" /> New task
        </Button>
      </div>

      {view === "day" && (
        <DayView
          date={cursor}
          tasks={tasks}
          onToggle={toggleTaskComplete}
          onDelete={deleteTask}
          onAdd={openNewTask}
        />
      )}
      {view === "week" && (
        <WeekView
          cursor={cursor}
          tasks={tasks}
          onSelectDay={(d) => {
            setCursor(d);
            setView("day");
          }}
        />
      )}
      {view === "month" && (
        <MonthView
          cursor={cursor}
          tasks={tasks}
          onSelectDay={(d) => {
            setCursor(d);
            setView("day");
          }}
        />
      )}

      <TaskFormModal
        open={showForm}
        onClose={() => setShowForm(false)}
        defaultDate={prefillDate}
      />
    </div>
  );
}

/* ---------------- Day View ---------------- */

function DayView({
  date,
  tasks,
  onToggle,
  onDelete,
  onAdd,
}: {
  date: Date;
  tasks: Task[];
  onToggle: (id: string, dateStr: string) => void;
  onDelete: (id: string) => void;
  onAdd: (dateISO?: string) => void;
}) {
  const dateISO = toISO(date);
  const dayTasks = tasksOnDate(tasks, dateISO);

  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-[5rem_1fr]">
        {HOURS.map((hour) => {
          const hourTasks = dayTasks.filter(
            (t) => Number(t.time.split(":")[0]) === hour,
          );
          return (
            <div key={hour} className="contents">
              <div className="border-b border-border px-3 py-3 text-xs font-medium text-muted-foreground">
                {formatHourLabel(hour)}
              </div>
              <div
                onClick={() => hourTasks.length === 0 && onAdd(dateISO)}
                className={cn(
                  "min-h-[3.75rem] border-b border-l border-border p-2 text-left transition-colors",
                  hourTasks.length === 0 &&
                    "cursor-pointer hover:bg-muted/40",
                )}
              >
                <div className="space-y-1.5">
                  {hourTasks.map((task) => {
                    const completed = isTaskCompletedOn(task, dateISO);
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "group flex items-center gap-2 rounded-lg border-l-4 bg-card px-2.5 py-2 shadow-sm",
                          completed
                            ? "border-success/60 bg-success-soft/40"
                            : "border-primary",
                        )}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggle(task.id, dateISO);
                          }}
                          aria-label="Toggle complete"
                          className="flex-shrink-0"
                        >
                          {completed ? (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-sm font-medium",
                              completed &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {task.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {formatTime12h(task.time)} · {task.durationMinutes}m
                            · <span className="capitalize">{task.category}</span>
                          </p>
                        </div>
                        <Badge tone={PRIORITY_TONE[task.priority]}>
                          {task.priority}
                        </Badge>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(task.id);
                          }}
                          className="rounded p-1 text-muted-foreground opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ---------------- Week View ---------------- */

function WeekView({
  cursor,
  tasks,
  onSelectDay,
}: {
  cursor: Date;
  tasks: Task[];
  onSelectDay: (d: Date) => void;
}) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const todayISO = toISO(new Date());

  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-[4.5rem_repeat(7,_minmax(0,_1fr))] border-b border-border bg-muted/30">
        <div />
        {days.map((d) => {
          const isToday = toISO(d) === todayISO;
          return (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => onSelectDay(d)}
              className="border-l border-border px-2 py-3 text-center hover:bg-muted/60"
            >
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {d.toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p
                className={cn(
                  "mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold",
                  isToday
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground",
                )}
              >
                {d.getDate()}
              </p>
            </button>
          );
        })}
      </div>

      <div className="max-h-[28rem] overflow-y-auto">
        {HOURS.map((hour) => (
          <div
            key={hour}
            className="grid grid-cols-[4.5rem_repeat(7,_minmax(0,_1fr))] border-b border-border last:border-b-0"
          >
            <div className="px-2 py-2 text-[11px] font-medium text-muted-foreground">
              {formatHourLabel(hour)}
            </div>
            {days.map((d) => {
              const dISO = toISO(d);
              const dayTasks = tasksOnDate(tasks, dISO).filter(
                (t) => Number(t.time.split(":")[0]) === hour,
              );
              return (
                <div
                  key={d.toISOString() + hour}
                  className="min-h-[2.75rem] space-y-0.5 border-l border-border p-1"
                >
                  {dayTasks.map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        "truncate rounded-md px-1.5 py-1 text-[11px] font-medium text-white",
                        task.category === "work" && "bg-primary",
                        task.category === "personal" && "bg-accent",
                        task.category === "wellness" && "bg-success",
                        task.category === "learning" && "bg-stone-600",
                      )}
                      title={`${task.name} · ${formatTime12h(task.time)}`}
                    >
                      {task.name}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Month View ---------------- */

function MonthView({
  cursor,
  tasks,
  onSelectDay,
}: {
  cursor: Date;
  tasks: Task[];
  onSelectDay: (d: Date) => void;
}) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let i = 1; i <= lastDay.getDate(); i++) {
    cells.push(new Date(year, month, i));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const todayISO = toISO(new Date());
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border bg-muted/30">
        {weekdays.map((w) => (
          <div
            key={w}
            className="px-2 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, idx) => {
          if (!d) {
            return (
              <div
                key={idx}
                className="min-h-[5.5rem] border-b border-l border-border bg-muted/20"
              />
            );
          }
          const dISO = toISO(d);
          const dayTasks = tasksOnDate(tasks, dISO);
          const isToday = dISO === todayISO;
          return (
            <button
              key={dISO}
              type="button"
              onClick={() => onSelectDay(d)}
              className="group min-h-[5.5rem] border-b border-l border-border p-1.5 text-left transition-colors hover:bg-muted/40"
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {d.getDate()}
                </span>
                {dayTasks.length > 0 && (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {dayTasks.length}
                  </span>
                )}
              </div>
              <div className="mt-1 space-y-0.5">
                {dayTasks.slice(0, 2).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-1 truncate text-[11px]"
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 flex-shrink-0 rounded-full",
                        CATEGORY_DOT[t.category],
                      )}
                    />
                    <span className="truncate text-muted-foreground">
                      {t.name}
                    </span>
                  </div>
                ))}
                {dayTasks.length > 2 && (
                  <p className="text-[10px] text-muted-foreground">
                    +{dayTasks.length - 2} more
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
