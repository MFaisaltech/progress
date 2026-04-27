import {
  createContext,
  useCallback,
  useContext,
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

  addTask: (task: Omit<Task, "id" | "completedDates">) => void;
  toggleTaskComplete: (id: string, dateStr: string) => void;
  deleteTask: (id: string) => void;

  addHabit: (habit: Omit<Habit, "id" | "logs" | "createdAt">) => void;
  logHabit: (id: string, dateStr: string, increment?: number) => void;
  resetHabitDay: (id: string, dateStr: string) => void;

  sendCoachMessage: (content: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [habits, setHabits] = useState<Habit[]>(seedHabits);
  const [coachMessages, setCoachMessages] =
    useState<CoachMessage[]>(seedCoachMessages);
  const [personality] = useState<CoachPersonality>(defaultPersonality);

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
          const next = Math.min(h.target, current + increment);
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

    // Simple canned coach reply — placeholder for real AI integration.
    window.setTimeout(() => {
      const replies = [
        "Got it. Let's break that down — what's the smallest first step you can take in the next 15 minutes?",
        "That's a solid intention. I'll watch your focus blocks today and nudge you if you drift.",
        "Noted. Based on your patterns, mornings are your power hours — want me to protect that window?",
        "I hear you. Progress beats perfection. What's one small win you can lock in before lunch?",
      ];
      const reply: CoachMessage = {
        id: `cm_${Date.now() + 1}`,
        role: "coach",
        content: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date().toISOString(),
      };
      setCoachMessages((prev) => [...prev, reply]);
    }, 600);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      tasks,
      habits,
      coachMessages,
      personality,
      addTask,
      toggleTaskComplete,
      deleteTask,
      addHabit,
      logHabit,
      resetHabitDay,
      sendCoachMessage,
    }),
    [
      tasks,
      habits,
      coachMessages,
      personality,
      addTask,
      toggleTaskComplete,
      deleteTask,
      addHabit,
      logHabit,
      resetHabitDay,
      sendCoachMessage,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
