export type ViewKey =
  | "dashboard"
  | "schedule"
  | "habits"
  | "analytics"
  | "coach";

export type RepeatType = "none" | "day" | "week" | "month";

export type TaskCategory = "work" | "personal" | "wellness" | "learning";
export type TaskPriority = "critical" | "high" | "medium" | "low";

export type Task = {
  id: string;
  name: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  durationMinutes: number;
  repeat: RepeatType;
  category: TaskCategory;
  priority: TaskPriority;
  completedDates: string[];
};

export type HabitFrequency = "daily" | "weekly";
export type HabitCategory =
  | "wellness"
  | "health"
  | "learning"
  | "fitness"
  | "personal";

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  /** Target count per period (e.g. 8 glasses, 30 minutes, 1 = simple done/not-done). */
  target: number;
  unit?: string; // e.g. "glasses", "minutes"
  /** Map of YYYY-MM-DD -> count logged that day. */
  logs: Record<string, number>;
  createdAt: string;
};

export type CoachMessage = {
  id: string;
  role: "coach" | "user";
  content: string;
  timestamp: string; // ISO
};

export type CoachPersonality = {
  name: string;
  style: "Conversational" | "Direct" | "Playful";
  motivation: "Encouraging" | "Challenging" | "Analytical";
  traits: {
    supportiveness: number; // 0-10
    directness: number;
    humor: number;
    challenge: number;
  };
};
