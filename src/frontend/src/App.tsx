import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { LeftSidebar } from "./components/LeftSidebar";
import { TopBar } from "./components/TopBar";
import { useActor } from "./hooks/useActor";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  useStreak,
  useUserProfile,
  useWeeklyProgress,
} from "./hooks/useQueries";
import type {
  NavView,
  StudySession,
  StudyTargetLocal,
  StudyTask,
} from "./types/study";
import { CalendarView } from "./views/CalendarView";
import { CommunityView } from "./views/CommunityView";
import { GoalsView } from "./views/GoalsView";
import { ProgressView } from "./views/ProgressView";
import { RoutinesView } from "./views/RoutinesView";
import { StudyDashboard } from "./views/StudyDashboard";

const qc = new QueryClient();

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

const DEFAULT_TARGET: StudyTargetLocal = {
  dailyHours: 6,
  focusSubjects: ["Web Development", "Computer Science"],
};

const DEFAULT_TASKS: StudyTask[] = [
  {
    localId: "t1",
    backendId: null,
    title: "Complete React hooks exercises",
    subject: "Web Development",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    localId: "t2",
    backendId: null,
    title: "Review TypeScript generics chapter",
    subject: "Programming",
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    localId: "t3",
    backendId: null,
    title: "Solve 3 LeetCode medium problems",
    subject: "Computer Science",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    localId: "t4",
    backendId: null,
    title: "Read system design patterns article",
    subject: "Architecture",
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

const today = new Date().toISOString().split("T")[0] ?? "";

const DEFAULT_SESSIONS: StudySession[] = [
  {
    id: "s1",
    title: "React Fundamentals & Hooks",
    subject: "Web Development",
    startTime: "09:00",
    endTime: "10:30",
    duration: 90,
    date: today,
  },
  {
    id: "s2",
    title: "Algorithm Practice — Binary Trees",
    subject: "Computer Science",
    startTime: "14:00",
    endTime: "15:00",
    duration: 60,
    date: today,
  },
  {
    id: "s3",
    title: "TypeScript Advanced Types",
    subject: "Programming",
    startTime: "16:30",
    endTime: "17:30",
    duration: 60,
    date: today,
  },
];

function buildWeeklyData(
  backendData:
    | {
        hoursPerDay: Array<[bigint, bigint]>;
        sessionsPerDay: Array<[bigint, bigint]>;
      }
    | null
    | undefined,
  sessions: StudySession[],
) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today2 = new Date();
  const weekDays = days.map((label, i) => {
    const d = new Date(today2);
    const dayOfWeek = today2.getDay(); // 0=Sun
    const mondayOffset = (dayOfWeek + 6) % 7; // days since monday
    d.setDate(today2.getDate() - mondayOffset + i);
    return { label, date: d.toISOString().split("T")[0] ?? "" };
  });

  if (backendData && backendData.hoursPerDay.length > 0) {
    return backendData.hoursPerDay.map(([ts, hrs]) => {
      const d = new Date(Number(ts) / 1_000_000);
      const dayLabel = d
        .toLocaleDateString("en-US", { weekday: "short" })
        .slice(0, 3);
      const sessCount =
        backendData.sessionsPerDay.find(([t2]) => t2 === ts)?.[1] ?? BigInt(0);
      return {
        day: dayLabel,
        hours: Number(hrs),
        sessions: Number(sessCount),
      };
    });
  }

  // Compute from local sessions
  return weekDays.map(({ label, date }) => {
    const daySessions = sessions.filter((s) => s.date === date);
    const hours = daySessions.reduce((s, sess) => s + sess.duration, 0) / 60;
    return {
      day: label,
      hours: Number.parseFloat(hours.toFixed(1)),
      sessions: daySessions.length,
    };
  });
}

function InnerApp() {
  const [activeView, setActiveView] = useState<NavView>("dashboard");
  const [tasks, setTasks] = useLocalStorage<StudyTask[]>(
    "studysync-tasks",
    DEFAULT_TASKS,
  );
  const [sessions, setSessions] = useLocalStorage<StudySession[]>(
    "studysync-sessions",
    DEFAULT_SESSIONS,
  );
  const [target, setTarget] = useLocalStorage<StudyTargetLocal>(
    "studysync-target",
    DEFAULT_TARGET,
  );

  const { actor } = useActor();
  const { data: streak = 0 } = useStreak();
  const { data: weeklyProgress } = useWeeklyProgress();
  const { data: userProfile } = useUserProfile();

  const userName = userProfile?.name ?? "Alex Johnson";
  const weeklyData = buildWeeklyData(weeklyProgress as any, sessions);

  const handleAddTask = useCallback(
    async (title: string, subject: string) => {
      const localId = generateId();
      const newTask: StudyTask = {
        localId,
        backendId: null,
        title,
        subject,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      if (actor) {
        try {
          const backendId = await actor.createTask(title, subject, null);
          setTasks((prev) =>
            prev.map((t) =>
              t.localId === localId
                ? { ...t, backendId: String(backendId) }
                : t,
            ),
          );
        } catch (e) {
          console.error("createTask failed", e);
        }
      }
    },
    [actor, setTasks],
  );

  const handleToggleTask = useCallback(
    async (localId: string) => {
      const task = tasks.find((t) => t.localId === localId);
      if (!task) return;
      const newCompleted = !task.completed;
      setTasks((prev) =>
        prev.map((t) =>
          t.localId === localId ? { ...t, completed: newCompleted } : t,
        ),
      );
      if (actor && task.backendId) {
        try {
          if (newCompleted) {
            await actor.completeTask(BigInt(task.backendId));
          }
        } catch (e) {
          console.error("completeTask failed", e);
        }
      }
    },
    [actor, tasks, setTasks],
  );

  const handleDeleteTask = useCallback(
    async (localId: string) => {
      const task = tasks.find((t) => t.localId === localId);
      if (!task) return;
      setTasks((prev) => prev.filter((t) => t.localId !== localId));
      if (actor && task.backendId) {
        try {
          await actor.deleteTask(BigInt(task.backendId));
        } catch (e) {
          console.error("deleteTask failed", e);
        }
      }
    },
    [actor, tasks, setTasks],
  );

  const handleAddSession = useCallback(
    (session: Omit<StudySession, "id">) => {
      const id = generateId();
      setSessions((prev) => [{ ...session, id }, ...prev]);
      if (actor) {
        const now = new Date();
        const [sh, sm] = session.startTime.split(":").map(Number);
        const [eh, em] = session.endTime.split(":").map(Number);
        const start = new Date(now.toDateString());
        start.setHours(sh ?? 0, sm ?? 0);
        const end = new Date(now.toDateString());
        end.setHours(eh ?? 0, em ?? 0);
        const startNs = BigInt(start.getTime()) * BigInt(1_000_000);
        const endNs = BigInt(end.getTime()) * BigInt(1_000_000);
        actor
          .logStudySession(startNs, endNs, session.subject, session.title)
          .catch((e) => console.error("logStudySession failed", e));
      }
      toast.success("Session logged!");
    },
    [actor, setSessions],
  );

  const handleSaveTarget = useCallback(
    async (newTarget: StudyTargetLocal) => {
      setTarget(newTarget);
      if (actor) {
        try {
          await actor.setStudyTarget({
            dailyHours: BigInt(Math.round(newTarget.dailyHours)),
            focusSubjects: newTarget.focusSubjects,
          });
          toast.success("Study target saved!");
        } catch (e) {
          console.error("setStudyTarget failed", e);
          toast.success("Study target saved locally!");
        }
      } else {
        toast.success("Study target saved!");
      }
    },
    [actor, setTarget],
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopBar
        activeView={activeView}
        onViewChange={setActiveView}
        userName={userName}
      />

      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar activeView={activeView} onViewChange={setActiveView} />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6">
            {activeView === "dashboard" && (
              <StudyDashboard
                userName={userName}
                tasks={tasks}
                sessions={sessions}
                target={target}
                streak={streak}
                weeklyData={weeklyData}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onAddSession={handleAddSession}
                onSaveTarget={handleSaveTarget}
              />
            )}
            {activeView === "goals" && (
              <GoalsView target={target} tasks={tasks} />
            )}
            {activeView === "routines" && <RoutinesView />}
            {activeView === "progress" && (
              <ProgressView weeklyData={weeklyData} streak={streak} />
            )}
            {activeView === "calendar" && <CalendarView sessions={sessions} />}
            {activeView === "community" && <CommunityView />}
          </div>

          <footer className="border-t border-border mt-8">
            <div className="max-w-[1200px] mx-auto px-6 py-4 text-center">
              <p className="text-muted-foreground text-xs">
                © {new Date().getFullYear()}. Built with ❤️ using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </footer>
        </main>
      </div>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <InnerApp />
    </QueryClientProvider>
  );
}
