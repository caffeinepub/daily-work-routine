import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { seedHabits, seedTasks, seedTimeBlocks } from "./data/seedData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { Habit, NavTab, Task, TimeBlock } from "./types";
import { Dashboard } from "./views/Dashboard";
import { HabitsView } from "./views/HabitsView";
import { ReportsView } from "./views/ReportsView";
import { TasksView } from "./views/TasksView";
import { TimelineView } from "./views/TimelineView";

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    "routinely-tasks",
    seedTasks,
  );
  const [habits, setHabits] = useLocalStorage<Habit[]>(
    "routinely-habits",
    seedHabits,
  );
  const [blocks, setBlocks] = useLocalStorage<TimeBlock[]>(
    "routinely-blocks",
    seedTimeBlocks,
  );

  // Task actions
  const handleAddTask = (title: string) => {
    const task: Task = {
      id: generateId(),
      title,
      completed: false,
      priority: "medium",
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [task, ...prev]);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Habit actions
  const handleToggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday
                ? h.streak + 1
                : Math.max(h.streak - 1, 0),
              completedDays: !h.completedToday
                ? h.completedDays + 1
                : Math.max(h.completedDays - 1, 0),
            }
          : h,
      ),
    );
  };

  const handleAddHabit = (name: string, icon: string) => {
    const colors = ["blue", "orange", "green", "purple"];
    const habit: Habit = {
      id: generateId(),
      name,
      icon,
      streak: 0,
      completedToday: false,
      targetDays: 30,
      completedDays: 0,
      color: colors[habits.length % colors.length]!,
    };
    setHabits((prev) => [...prev, habit]);
  };

  // Block actions
  const handleAddBlock = (block: Omit<TimeBlock, "id">) => {
    setBlocks((prev) => [...prev, { ...block, id: generateId() }]);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {activeTab === "dashboard" && (
          <Dashboard
            tasks={tasks}
            habits={habits}
            blocks={blocks}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onToggleHabit={handleToggleHabit}
            onAddBlock={handleAddBlock}
            onDeleteBlock={handleDeleteBlock}
          />
        )}
        {activeTab === "tasks" && (
          <TasksView
            tasks={tasks}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        )}
        {activeTab === "habits" && (
          <HabitsView
            habits={habits}
            onToggleHabit={handleToggleHabit}
            onAddHabit={handleAddHabit}
          />
        )}
        {activeTab === "timeline" && (
          <TimelineView
            blocks={blocks}
            onAddBlock={handleAddBlock}
            onDeleteBlock={handleDeleteBlock}
          />
        )}
        {activeTab === "reports" && (
          <ReportsView tasks={tasks} habits={habits} />
        )}
      </main>

      <footer className="header-gradient mt-8">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center">
          <p className="text-white/60 text-xs">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 hover:text-white underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <Toaster />
    </div>
  );
}
