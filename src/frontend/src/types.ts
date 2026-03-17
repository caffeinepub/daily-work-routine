export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  streak: number;
  completedToday: boolean;
  targetDays: number;
  completedDays: number;
  color: string;
}

export interface TimeBlock {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  color: "blue" | "orange" | "green" | "purple";
  description?: string;
}

export type NavTab = "dashboard" | "tasks" | "habits" | "timeline" | "reports";
