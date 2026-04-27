"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  CoachMessage,
  CoachPersonality,
  Habit,
  Task,
} from "./types";
import {
  defaultPersonality,
  seedCoachMessages,
  seedHabits,
  seedTasks,
} from "./seed";

type AppContextValue = {
  tasks: Task[];
  habits: Habit[];
  coachMessages: CoachMessage[];
  personality: CoachPersonality;
  hydrated: boolean;

  addTask: (task: Omit<Task, "id" | "completedDates">) => void;
  toggleTaskComplete: (id: string, dateStr: string) => void;
  deleteTask: (id: string) => void;

  addHabit: (habit: Omit<Habit, "id" | "logs" | "createdAt">) => void;
  logHabit: (id: string, dateStr: string, increment?: number) => void;
  resetHabitDay: (id: string, dateStr: string) => void;

  sendCoachMessage: (content: string) => void;
  resetAllData: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  tasks: "progress.tasks.v1",
  habits: "progress.habits.v1",
  coach: "progress.coach.v1",
} as const;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / private mode errors */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [habits, setHabits] = useState<Habit[]>(seedHabits);
  const [coachMessages, setCoachMessages] =
    useState<CoachMessage[]>(seedCoachMessages);
  const [personality] = useState<CoachPersonality>(defaultPersonality);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount (avoids SSR mismatch)
  useEffect(() => {
    setTasks(safeRead<Task[]>(STORAGE_KEYS.tasks, seedTasks));
    setHabits(safeRead<Habit[]>(STORAGE_KEYS.habits, seedHabits));
    setCoachMessages(
      safeRead<CoachMessage[]>(STORAGE_KEYS.coach, seedCoachMessages),
    );
    setHydrated(true);
  }, []);

  // Persist on change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.tasks, tasks);
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.habits, habits);
  }, [habits, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.coach, coachMessages);
  }, [coachMessages, hydrated]);

  const addTask = useCallback(
    (task: Omit<Task, "id" | "completedDates">) => {
      setTasks((prev) => [
        ...prev,
        {
          ...task,
          id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          completedDates: [],
        },
      ]);
    },
    [],
  );

  const toggleTaskComplete = useCallback((id: string, dateStr: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const completed = task.completedDates.includes(dateStr);
        return {
          ...task,
          completedDates: completed
            ? task.completedDates.filter((d) => d !== dateStr)
            : [...task.completedDates, dateStr],
        };
      }),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addHabit = useCallback(
    (habit: Omit<Habit, "id" | "logs" | "createdAt">) => {
      setHabits((prev) => [
        ...prev,
        {
          ...habit,
          id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          logs: {},
          createdAt: new Date().toISOString().split("T")[0],
        },
      ]);
    },
    [],
  );

  const logHabit = useCallback(
    (id: string, dateStr: string, increment = 1) => {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const current = h.logs[dateStr] ?? 0;
          const next = Math.max(0, Math.min(h.target, current + increment));
          return { ...h, logs: { ...h.logs, [dateStr]: next } };
        }),
      );
    },
    [],
  );

  const resetHabitDay = useCallback((id: string, dateStr: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const next = { ...h.logs };
        delete next[dateStr];
        return { ...h, logs: next };
      }),
    );
  }, []);

  const sendCoachMessage = useCallback((content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const userMsg: CoachMessage = {
      id: `cm_${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setCoachMessages((prev) => [...prev, userMsg]);

    // Local rule-based reply (self-contained, no external API).
    window.setTimeout(() => {
      const reply = generateCoachReply(trimmed);
      const replyMsg: CoachMessage = {
        id: `cm_${Date.now() + 1}`,
        role: "coach",
        content: reply,
        timestamp: new Date().toISOString(),
      };
      setCoachMessages((prev) => [...prev, replyMsg]);
    }, 550);
  }, []);

  const resetAllData = useCallback(() => {
    setTasks(seedTasks);
    setHabits(seedHabits);
    setCoachMessages(seedCoachMessages);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      tasks,
      habits,
      coachMessages,
      personality,
      hydrated,
      addTask,
      toggleTaskComplete,
      deleteTask,
      addHabit,
      logHabit,
      resetHabitDay,
      sendCoachMessage,
      resetAllData,
    }),
    [
      tasks,
      habits,
      coachMessages,
      personality,
      hydrated,
      addTask,
      toggleTaskComplete,
      deleteTask,
      addHabit,
      logHabit,
      resetHabitDay,
      sendCoachMessage,
      resetAllData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

/* -------------------- Local coach reply engine -------------------- */

function generateCoachReply(input: string): string {
  const text = input.toLowerCase();

  if (
    text.includes("weekly review") ||
    text.includes("review") ||
    text.includes("week")
  ) {
    return "Let's run your weekly review. Which goal moved the most this week, and which one feels stuck? Naming the stuck one is half the battle.";
  }
  if (
    text.includes("plan tomorrow") ||
    text.includes("tomorrow") ||
    text.includes("plan")
  ) {
    return "Great instinct planning ahead. Pick the one task that would make tomorrow a win even if nothing else gets done — schedule it in your 10–11 AM peak window.";
  }
  if (
    text.includes("motivat") ||
    text.includes("stuck") ||
    text.includes("tired")
  ) {
    return "I hear you. Energy isn't the problem — momentum is. Set a 10-minute timer and start the smallest piece. You're allowed to stop after.";
  }
  if (
    text.includes("goal") ||
    text.includes("check-in") ||
    text.includes("checkin")
  ) {
    return "Quick check-in: which of your active goals is closest to a milestone? Let's pull one tangible action from it into today.";
  }
  if (
    text.includes("habit") ||
    text.includes("streak") ||
    text.includes("meditation")
  ) {
    return "Streaks are leverage. The minimum viable version of your habit still counts — protect the chain even on hard days.";
  }
  if (text.includes("schedule") || text.includes("calendar")) {
    return "Look at your blocks: where is your deep work protected? If two priorities share the same morning, one of them isn't actually a priority today.";
  }
  if (text.includes("hello") || text.includes("hi") || text.length < 6) {
    return "Hey. What's on your mind? You can ask me to plan your day, run a review, or just talk through what's blocking you.";
  }

  const general = [
    "Got it. What's the smallest first step you can take in the next 15 minutes?",
    "Noted. Based on your patterns, mornings are your power hours — want me to protect that window?",
    "That's a solid intention. Progress beats perfection — what's one small win you can lock in before lunch?",
    "Heard. Let's translate that into one concrete action on your schedule today.",
  ];
  return general[Math.floor(Math.random() * general.length)];
}
