import { motion } from "motion/react";
import type { Habit, Task } from "../types";

interface WeeklyProgressProps {
  tasks: Task[];
  habits: Habit[];
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Simulated weekly data
const weeklyTaskData = [4, 6, 3, 7, 5, 2, 1];
const weeklyHabitData = [75, 80, 60, 90, 85, 50, 40];

export function WeeklyProgress({ tasks, habits }: WeeklyProgressProps) {
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const habitsCompleted = habits.filter((h) => h.completedToday).length;
  const habitPercent =
    habits.length > 0 ? Math.round((habitsCompleted / habits.length) * 100) : 0;
  const productivityScore = Math.round(
    (completedTasks / Math.max(totalTasks, 1)) * 100,
  );

  const maxBar = Math.max(...weeklyTaskData);

  return (
    <div
      className="bg-card border border-border rounded-xl shadow-card p-6"
      data-ocid="reports.panel"
    >
      <h2 className="text-base font-semibold text-foreground mb-5">
        Weekly Progress Overview
      </h2>

      {/* KPI tiles */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div
          className="bg-accent/50 rounded-lg p-4"
          data-ocid="reports.tasks.card"
        >
          <p className="text-xs text-muted-foreground mb-1">Tasks Completed</p>
          <p className="text-2xl font-bold text-foreground">
            {completedTasks}
            <span className="text-sm font-normal text-muted-foreground">
              /{totalTasks}
            </span>
          </p>
          <p className="text-xs text-primary mt-1 font-medium">
            {totalTasks > 0
              ? `${Math.round((completedTasks / totalTasks) * 100)}% done`
              : "No tasks yet"}
          </p>
        </div>
        <div
          className="bg-accent/50 rounded-lg p-4"
          data-ocid="reports.productivity.card"
        >
          <p className="text-xs text-muted-foreground mb-1">
            Productivity Score
          </p>
          <p className="text-2xl font-bold text-foreground">
            {productivityScore}
            <span className="text-sm font-normal text-muted-foreground">%</span>
          </p>
          <p className="text-xs text-green-600 mt-1 font-medium">
            ↑ 8% from last week
          </p>
        </div>
        <div
          className="bg-accent/50 rounded-lg p-4"
          data-ocid="reports.habits.card"
        >
          <p className="text-xs text-muted-foreground mb-1">
            Habits Maintained
          </p>
          <p className="text-2xl font-bold text-foreground">
            {habitPercent}
            <span className="text-sm font-normal text-muted-foreground">%</span>
          </p>
          <p className="text-xs text-secondary mt-1 font-medium">
            {habitsCompleted}/{habits.length} today
          </p>
        </div>
      </div>

      {/* Bar chart */}
      <div>
        <p className="text-xs text-muted-foreground mb-3">
          Tasks Completed per Day
        </p>
        <div className="flex items-end gap-2 h-24">
          {DAYS.map((day, i) => {
            const heightPct = (weeklyTaskData[i]! / maxBar) * 100;
            const isToday = i === 1; // Tuesday
            return (
              <div
                key={day}
                className="flex flex-col items-center gap-1 flex-1"
                data-ocid={`reports.chart_point.${i + 1}`}
              >
                <span className="text-xs text-muted-foreground">
                  {weeklyTaskData[i]}
                </span>
                <div
                  className="w-full rounded-t-sm overflow-hidden"
                  style={{ height: 64 }}
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className={`w-full rounded-t-sm ${
                      isToday ? "bg-secondary" : "bg-primary/70"
                    }`}
                    style={{ marginTop: "auto" }}
                  />
                </div>
                <span
                  className={`text-xs ${isToday ? "font-bold text-foreground" : "text-muted-foreground"}`}
                >
                  {day}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-primary/70" />
            <span className="text-xs text-muted-foreground">Other days</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-secondary" />
            <span className="text-xs text-muted-foreground">Today</span>
          </div>
        </div>
      </div>

      {/* Habit heatmap row */}
      <div className="mt-5">
        <p className="text-xs text-muted-foreground mb-3">
          Daily Habit Completion Rate
        </p>
        <div className="flex items-end gap-2">
          {DAYS.map((day, i) => (
            <div key={day} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full h-4 rounded-sm"
                style={{
                  backgroundColor: `oklch(0.49 0.16 258 / ${weeklyHabitData[i]! / 100})`,
                }}
              />
              <span className="text-xs text-muted-foreground">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
