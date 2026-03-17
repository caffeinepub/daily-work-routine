import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Check } from "lucide-react";
import type { Habit } from "../types";
import { CircularRing } from "./CircularRing";

interface HabitsCardProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  limit?: number;
}

const ringColors: Record<string, string> = {
  blue: "oklch(0.49 0.16 258)",
  orange: "oklch(0.74 0.12 57)",
  green: "oklch(0.58 0.14 163)",
  purple: "oklch(0.65 0.18 290)",
};

export function HabitsCard({ habits, onToggleHabit, limit }: HabitsCardProps) {
  const displayHabits = limit ? habits.slice(0, limit) : habits;
  const completedCount = habits.filter((h) => h.completedToday).length;
  const overallPercent =
    habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Overall progress */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          {completedCount}/{habits.length} completed today
        </span>
        <span className="text-sm font-bold text-primary">
          {overallPercent}%
        </span>
      </div>
      <Progress value={overallPercent} className="h-2" />

      {/* Habit list */}
      <div
        className="flex flex-col gap-2 overflow-y-auto flex-1"
        data-ocid="habits.list"
      >
        {displayHabits.map((habit, i) => (
          <div
            key={habit.id}
            data-ocid={`habits.item.${i + 1}`}
            className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <span className="text-xl leading-none">{habit.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{habit.name}</p>
              <p className="text-xs text-muted-foreground">
                🔥 {habit.streak} day streak
              </p>
            </div>
            <CircularRing
              percent={Math.round(
                (habit.completedDays / habit.targetDays) * 100,
              )}
              size={38}
              strokeWidth={3}
              color={ringColors[habit.color] ?? ringColors.blue}
            />
            <Button
              data-ocid={`habits.toggle.${i + 1}`}
              size="sm"
              variant={habit.completedToday ? "default" : "outline"}
              onClick={() => onToggleHabit(habit.id)}
              className="h-7 w-7 p-0 shrink-0"
              aria-label={habit.completedToday ? "Mark undone" : "Mark done"}
            >
              <Check size={12} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
