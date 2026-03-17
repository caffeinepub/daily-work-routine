import { motion } from "motion/react";
import { WeeklyProgress } from "../components/WeeklyProgress";
import type { Habit, Task } from "../types";

interface ReportsViewProps {
  tasks: Task[];
  habits: Habit[];
}

export function ReportsView({ tasks, habits }: ReportsViewProps) {
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const habitsCompleted = habits.filter((h) => h.completedToday).length;
  const avgStreak =
    habits.length > 0
      ? Math.round(habits.reduce((s, h) => s + h.streak, 0) / habits.length)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5"
    >
      <div className="bg-card border border-border rounded-xl shadow-card p-6">
        <h1 className="text-xl font-bold text-foreground mb-1">
          Reports & Insights
        </h1>
        <p className="text-sm text-muted-foreground">
          Your productivity snapshot
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Tasks", value: totalTasks, icon: "📋" },
          { label: "Completed", value: completedTasks, icon: "✅" },
          {
            label: "Habits Today",
            value: `${habitsCompleted}/${habits.length}`,
            icon: "🎯",
          },
          { label: "Avg Streak", value: `${avgStreak}d`, icon: "🔥" },
        ].map((stat, i) => (
          <div
            key={stat.label}
            data-ocid={`reports.card.${i + 1}`}
            className="bg-card border border-border rounded-xl shadow-card p-5 text-center"
          >
            <p className="text-3xl mb-2">{stat.icon}</p>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <WeeklyProgress tasks={tasks} habits={habits} />
    </motion.div>
  );
}
