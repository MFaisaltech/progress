import type {
  CoachMessage,
  CoachPersonality,
  Habit,
  Task,
} from "./types";

const todayISO = () => new Date().toISOString().split("T")[0];

const offsetDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export const seedTasks: Task[] = [
  {
    id: "t1",
    name: "Complete project proposal",
    notes: "Final draft for Q1 product strategy review",
    date: todayISO(),
    time: "14:00",
    durationMinutes: 120,
    repeat: "none",
    category: "work",
    priority: "critical",
    completedDates: [],
  },
  {
    id: "t2",
    name: "Team standup",
    date: todayISO(),
    time: "16:30",
    durationMinutes: 30,
    repeat: "day",
    category: "work",
    priority: "medium",
    completedDates: [],
  },
  {
    id: "t3",
    name: "Deep work — design system",
    date: todayISO(),
    time: "09:00",
    durationMinutes: 120,
    repeat: "none",
    category: "work",
    priority: "high",
    completedDates: [todayISO()],
  },
  {
    id: "t4",
    name: "Review pull requests",
    date: todayISO(),
    time: "11:30",
    durationMinutes: 45,
    repeat: "day",
    category: "work",
    priority: "medium",
    completedDates: [todayISO()],
  },
  {
    id: "t5",
    name: "Reading — Atomic Habits",
    date: todayISO(),
    time: "20:00",
    durationMinutes: 30,
    repeat: "day",
    category: "learning",
    priority: "low",
    completedDates: [],
  },
  {
    id: "t6",
    name: "Grocery run",
    date: offsetDate(1),
    time: "18:00",
    durationMinutes: 45,
    repeat: "none",
    category: "personal",
    priority: "low",
    completedDates: [],
  },
  {
    id: "t7",
    name: "Quarterly planning",
    date: offsetDate(2),
    time: "10:00",
    durationMinutes: 90,
    repeat: "none",
    category: "work",
    priority: "high",
    completedDates: [],
  },
];

const buildHabitLogs = (
  daysBack: number,
  pattern: (i: number) => number,
): Record<string, number> => {
  const logs: Record<string, number> = {};
  for (let i = 0; i < daysBack; i++) {
    const date = offsetDate(-i);
    const value = pattern(i);
    if (value > 0) logs[date] = value;
  }
  return logs;
};

export const seedHabits: Habit[] = [
  {
    id: "h1",
    name: "Morning Meditation",
    emoji: "🧘",
    category: "wellness",
    frequency: "daily",
    target: 1,
    logs: buildHabitLogs(30, (i) => (i < 7 ? 1 : Math.random() > 0.2 ? 1 : 0)),
    createdAt: offsetDate(-60),
  },
  {
    id: "h2",
    name: "Drink Water",
    emoji: "💧",
    category: "health",
    frequency: "daily",
    target: 8,
    unit: "glasses",
    logs: {
      ...buildHabitLogs(30, (i) =>
        i === 0 ? 5 : Math.floor(6 + Math.random() * 3),
      ),
    },
    createdAt: offsetDate(-45),
  },
  {
    id: "h3",
    name: "Read",
    emoji: "📚",
    category: "learning",
    frequency: "daily",
    target: 30,
    unit: "minutes",
    logs: buildHabitLogs(30, (i) =>
      i === 0 ? 15 : Math.random() > 0.3 ? 30 : 0,
    ),
    createdAt: offsetDate(-21),
  },
  {
    id: "h4",
    name: "Exercise",
    emoji: "🏃",
    category: "fitness",
    frequency: "weekly",
    target: 3,
    logs: buildHabitLogs(30, (i) => ([0, 2, 4].includes(i % 7) ? 1 : 0)),
    createdAt: offsetDate(-90),
  },
];

export const seedCoachMessages: CoachMessage[] = [
  {
    id: "m1",
    role: "coach",
    content:
      "Good morning! Ready to crush today? Your meditation streak is at 7 days — that's incredible consistency. What's the one thing you want to win at today?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "m2",
    role: "user",
    content:
      "Thanks! I want to finish the project proposal without context-switching.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.9).toISOString(),
  },
  {
    id: "m3",
    role: "coach",
    content:
      "Love the focus. Based on your patterns, you're sharpest 9–11 AM. I've left that block clear — guard it like a meeting. I'll check in at noon.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.85).toISOString(),
  },
];

export const defaultPersonality: CoachPersonality = {
  name: "Alex",
  style: "Conversational",
  motivation: "Encouraging",
  traits: {
    supportiveness: 8,
    directness: 6,
    humor: 5,
    challenge: 7,
  },
};
