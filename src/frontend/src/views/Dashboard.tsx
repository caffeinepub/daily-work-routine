import { motion } from "motion/react";
import { HabitsCard } from "../components/HabitsCard";
import { TasksCard } from "../components/TasksCard";
import { TimelineCard } from "../components/TimelineCard";
import { WeeklyProgress } from "../components/WeeklyProgress";
import type { Habit, Task, TimeBlock } from "../types";

interface DashboardProps {
  tasks: Task[];
  habits: Habit[];
  blocks: TimeBlock[];
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onAddBlock: (block: Omit<TimeBlock, "id">) => void;
  onDeleteBlock: (id: string) => void;
}

export function Dashboard({
  tasks,
  habits,
  blocks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onToggleHabit,
  onAddBlock,
  onDeleteBlock,
}: DashboardProps) {
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6"
    >
      {/* Welcome section */}
      <div className="flex items-center justify-between bg-card border border-border rounded-xl shadow-card px-6 py-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good morning, Sarah! 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{dateStr}</p>
          <p className="text-sm text-primary font-medium mt-2">
            You have {tasks.filter((t) => !t.completed).length} tasks remaining
            today.
          </p>
        </div>
        <div className="hidden md:flex items-center justify-center w-24 h-24 rounded-2xl bg-accent/60">
          <span className="text-5xl">📋</span>
        </div>
      </div>

      {/* 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Tasks */}
        <div
          className="bg-card border border-border rounded-xl shadow-card p-5 flex flex-col min-h-80"
          data-ocid="tasks.panel"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">
              My Task Lists
            </h2>
            <span className="text-xs text-muted-foreground">
              {tasks.filter((t) => !t.completed).length} pending
            </span>
          </div>
          <TasksCard
            tasks={tasks}
            onAddTask={onAddTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            limit={5}
          />
        </div>

        {/* Habits */}
        <div
          className="bg-card border border-border rounded-xl shadow-card p-5 flex flex-col min-h-80"
          data-ocid="habits.panel"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">
              Habit Tracking
            </h2>
            <span className="text-xs text-muted-foreground">Today</span>
          </div>
          <HabitsCard habits={habits} onToggleHabit={onToggleHabit} limit={4} />
        </div>

        {/* Timeline */}
        <div
          className="bg-card border border-border rounded-xl shadow-card p-5 flex flex-col min-h-80"
          data-ocid="timeline.panel"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">
              Today's Time Blocks
            </h2>
            <span className="text-xs text-muted-foreground">
              {blocks.length} blocks
            </span>
          </div>
          <TimelineCard
            blocks={blocks}
            onAddBlock={onAddBlock}
            onDeleteBlock={onDeleteBlock}
            compact
          />
        </div>
      </div>

      {/* Weekly progress */}
      <WeeklyProgress tasks={tasks} habits={habits} />
    </motion.div>
  );
}
