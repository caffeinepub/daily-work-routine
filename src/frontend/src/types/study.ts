export interface StudyTask {
  localId: string;
  backendId: string | null; // stringified bigint
  title: string;
  subject: string;
  completed: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  title: string;
  subject: string;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  duration: number; // minutes
  date: string; // ISO date string
}

export interface StudyTargetLocal {
  dailyHours: number;
  focusSubjects: string[];
}

export type NavView =
  | "dashboard"
  | "goals"
  | "progress"
  | "calendar"
  | "community"
  | "routines";
