import { CurrentStreakCard } from "../components/cards/CurrentStreakCard";
import { DailyProgressCard } from "../components/cards/DailyProgressCard";
import { DailyRoutinesCard } from "../components/cards/DailyRoutinesCard";
import { FocusTasksCard } from "../components/cards/FocusTasksCard";
import { StudySessionsCard } from "../components/cards/StudySessionsCard";
import { TargetSettingCard } from "../components/cards/TargetSettingCard";
import { WeeklyOverviewCard } from "../components/cards/WeeklyOverviewCard";
import type { StudySession, StudyTargetLocal, StudyTask } from "../types/study";

interface WeeklyDay {
  day: string;
  hours: number;
  sessions: number;
}

interface StudyDashboardProps {
  userName: string;
  tasks: StudyTask[];
  sessions: StudySession[];
  target: StudyTargetLocal;
  streak: number;
  weeklyData: WeeklyDay[];
  onAddTask: (title: string, subject: string) => Promise<void>;
  onToggleTask: (id: string) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddSession: (session: Omit<StudySession, "id">) => void;
  onSaveTarget: (target: StudyTargetLocal) => Promise<void>;
}

export function StudyDashboard({
  userName,
  tasks,
  sessions,
  target,
  streak,
  weeklyData,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddSession,
  onSaveTarget,
}: StudyDashboardProps) {
  const today = new Date().toISOString().split("T")[0] ?? "";
  const todaySessions = sessions.filter((s) => s.date === today);
  const studyMinutesToday = todaySessions.reduce(
    (s, sess) => s + sess.duration,
    0,
  );
  const completedTasks = tasks.filter((t) => t.completed).length;
  const firstName = userName.split(" ")[0] ?? userName;

  return (
    <div data-ocid="dashboard.page">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-[28px] font-bold text-foreground">
          Welcome back, {firstName}! 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Daily Routines - full width at top */}
      <div className="mb-4">
        <DailyRoutinesCard />
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Row 1 */}
        <div className="md:col-span-5">
          <DailyProgressCard
            studyMinutes={studyMinutesToday}
            targetHours={target.dailyHours}
            tasksCompleted={completedTasks}
            totalTasks={tasks.length}
          />
        </div>
        <div className="md:col-span-4">
          <WeeklyOverviewCard
            data={weeklyData}
            targetHours={target.dailyHours}
          />
        </div>
        <div className="md:col-span-3">
          <CurrentStreakCard streak={streak} />
        </div>

        {/* Row 2 */}
        <div className="md:col-span-5">
          <StudySessionsCard sessions={sessions} onAddSession={onAddSession} />
        </div>
        <div className="md:col-span-4">
          <TargetSettingCard target={target} onSave={onSaveTarget} />
        </div>
        <div className="md:col-span-3">
          <FocusTasksCard
            tasks={tasks}
            onAdd={onAddTask}
            onToggle={onToggleTask}
            onDelete={onDeleteTask}
            defaultSubject={target.focusSubjects[0] ?? "General"}
          />
        </div>
      </div>
    </div>
  );
}
