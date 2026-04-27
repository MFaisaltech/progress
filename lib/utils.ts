import type { Habit, Task } from "./types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const toISO = (d: Date) => d.toISOString().split("T")[0];

export const addDays = (d: Date, n: number) => {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
};

export const startOfWeek = (d: Date) => {
  const out = new Date(d);
  out.setDate(d.getDate() - d.getDay());
  out.setHours(0, 0, 0, 0);
  return out;
};

export const formatHourLabel = (hour: number) => {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
};

export const formatTime12h = (time: string) => {
  const [hStr, mStr] = time.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${display}:${mStr} ${suffix}`;
};

/**
 * Returns true if a (possibly recurring) task is active on the given date.
 */
export function isTaskOnDate(task: Task, dateISO: string): boolean {
  const target = new Date(dateISO + "T00:00:00");
  const taskStart = new Date(task.date + "T00:00:00");

  if (target < taskStart) return false;

  switch (task.repeat) {
    case "none":
      return task.date === dateISO;
    case "day":
      return true;
    case "week":
      return target.getDay() === taskStart.getDay();
    case "month":
      return target.getDate() === taskStart.getDate();
  }
}

export function tasksOnDate(tasks: Task[], dateISO: string) {
  return tasks
    .filter((t) => isTaskOnDate(t, dateISO))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function isTaskCompletedOn(task: Task, dateISO: string) {
  return task.completedDates.includes(dateISO);
}

/** Compute current consecutive-day streak for a habit ending today. */
export function currentStreak(habit: Habit): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = addDays(today, -i);
    const key = toISO(d);
    const value = habit.logs[key] ?? 0;
    const completed =
      habit.frequency === "daily" ? value >= habit.target : value >= 1;
    if (completed) {
      streak++;
    } else if (i === 0) {
      // Today not yet complete shouldn't break a streak.
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function longestStreak(habit: Habit): number {
  const dates = Object.keys(habit.logs)
    .filter((d) => {
      const v = habit.logs[d];
      return habit.frequency === "daily" ? v >= habit.target : v >= 1;
    })
    .sort();
  if (dates.length === 0) return 0;

  let longest = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const next = new Date(dates[i]);
    const diff = Math.round(
      (next.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diff === 1) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

export function adherence30d(habit: Habit): number {
  const today = new Date();
  let hit = 0;
  for (let i = 0; i < 30; i++) {
    const key = toISO(addDays(today, -i));
    const v = habit.logs[key] ?? 0;
    if (habit.frequency === "daily" ? v >= habit.target : v >= 1) hit++;
  }
  return Math.round((hit / 30) * 100);
}
