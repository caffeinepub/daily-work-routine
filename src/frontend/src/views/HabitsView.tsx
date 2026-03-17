import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Flame, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CircularRing } from "../components/CircularRing";
import type { Habit } from "../types";

interface HabitsViewProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (name: string, icon: string) => void;
}

const ringColors: Record<string, string> = {
  blue: "oklch(0.49 0.16 258)",
  orange: "oklch(0.74 0.12 57)",
  green: "oklch(0.58 0.14 163)",
  purple: "oklch(0.65 0.18 290)",
};

const COLORS = ["blue", "orange", "green", "purple"] as const;
const ICONS = ["💪", "📚", "💧", "✍️", "🧘", "🏃", "🎯", "🌿"];

export function HabitsView({
  habits,
  onToggleHabit,
  onAddHabit,
}: HabitsViewProps) {
  const [newHabit, setNewHabit] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("🎯");
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = () => {
    if (newHabit.trim()) {
      onAddHabit(newHabit.trim(), selectedIcon);
      setNewHabit("");
      setShowAdd(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5"
    >
      <div className="bg-card border border-border rounded-xl shadow-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Habit Tracker</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {habits.filter((h) => h.completedToday).length}/{habits.length}{" "}
              habits completed today
            </p>
          </div>
          <Button
            data-ocid="habits.open_modal_button"
            onClick={() => setShowAdd(!showAdd)}
            variant={showAdd ? "outline" : "default"}
          >
            <Plus size={16} className="mr-1" /> Add Habit
          </Button>
        </div>

        <Progress
          value={
            habits.length > 0
              ? Math.round(
                  (habits.filter((h) => h.completedToday).length /
                    habits.length) *
                    100,
                )
              : 0
          }
          className="h-3"
        />

        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-muted/30 rounded-lg border border-border"
            data-ocid="habits.panel"
          >
            <p className="text-sm font-medium mb-3">New Habit</p>
            <div className="flex gap-2 mb-3">
              <Input
                data-ocid="habits.input"
                placeholder="Habit name..."
                value={newHabit}
                onChange={(e) => setNewHabit(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
            </div>
            <div className="flex gap-2 flex-wrap mb-3">
              {ICONS.map((icon) => (
                <button
                  type="button"
                  key={icon}
                  onClick={() => setSelectedIcon(icon)}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-colors ${
                    selectedIcon === icon
                      ? "bg-primary/20 ring-2 ring-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button
                data-ocid="habits.submit_button"
                size="sm"
                onClick={handleAdd}
              >
                Add Habit
              </Button>
              <Button
                data-ocid="habits.cancel_button"
                size="sm"
                variant="outline"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        data-ocid="habits.list"
      >
        {habits.length === 0 && (
          <div
            className="col-span-2 text-center py-12 text-muted-foreground"
            data-ocid="habits.empty_state"
          >
            <p className="text-4xl mb-3">🌱</p>
            <p className="text-sm font-medium">
              No habits yet. Add your first one!
            </p>
          </div>
        )}
        {habits.map((habit, i) => {
          const pct = Math.round(
            (habit.completedDays / habit.targetDays) * 100,
          );
          const color = COLORS[i % COLORS.length]!;
          return (
            <motion.div
              key={habit.id}
              data-ocid={`habits.item.${i + 1}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-card border border-border rounded-xl shadow-card p-5 ${
                habit.completedToday ? "ring-2 ring-primary/30" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-accent/60 flex items-center justify-center text-2xl">
                    {habit.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{habit.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Flame size={12} className="text-secondary" />
                      <span className="text-xs text-muted-foreground">
                        {habit.streak} day streak
                      </span>
                    </div>
                  </div>
                </div>
                <CircularRing
                  percent={pct}
                  size={48}
                  strokeWidth={4}
                  color={ringColors[color] ?? ringColors.blue}
                  label={`${habit.name} progress`}
                />
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">
                  {habit.completedDays}/{habit.targetDays} days
                </span>
                <span className="text-xs font-semibold text-primary">
                  {pct}%
                </span>
              </div>
              <Progress value={pct} className="h-1.5 mb-3" />
              <Button
                data-ocid={`habits.toggle.${i + 1}`}
                size="sm"
                variant={habit.completedToday ? "default" : "outline"}
                className="w-full h-8"
                onClick={() => onToggleHabit(habit.id)}
              >
                {habit.completedToday ? "✓ Completed Today" : "Mark as Done"}
              </Button>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
