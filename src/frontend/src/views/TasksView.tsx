import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Task } from "../types";

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const priorityColor: Record<Task["priority"], string> = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};

export function TasksView({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: TasksViewProps) {
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const handleAdd = () => {
    if (newTask.trim()) {
      onAddTask(newTask.trim());
      setNewTask("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-card border border-border rounded-xl shadow-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-foreground">All Tasks</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {tasks.filter((t) => !t.completed).length} remaining ·{" "}
            {tasks.filter((t) => t.completed).length} completed
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        <Input
          data-ocid="todo.input"
          placeholder="Add a new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button data-ocid="todo.add_button" onClick={handleAdd}>
          <Plus size={16} className="mr-1" /> Add Task
        </Button>
      </div>

      <div className="flex items-center gap-3 mb-5">
        <span className="text-sm text-muted-foreground">Filter:</span>
        <Select
          value={filter}
          onValueChange={(v) => setFilter(v as typeof filter)}
        >
          <SelectTrigger data-ocid="tasks.select" className="w-36 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tasks</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground ml-auto">
          {filtered.length} tasks
        </span>
      </div>

      <div className="flex flex-col gap-2" data-ocid="todo.list">
        {filtered.length === 0 && (
          <div
            className="text-center py-12 text-muted-foreground"
            data-ocid="todo.empty_state"
          >
            <p className="text-4xl mb-3">✅</p>
            <p className="text-sm font-medium">No tasks here!</p>
          </div>
        )}
        {filtered.map((task, i) => (
          <div
            key={task.id}
            data-ocid={`todo.item.${i + 1}`}
            className="group flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
          >
            <Checkbox
              data-ocid={`todo.checkbox.${i + 1}`}
              checked={task.completed}
              onCheckedChange={() => onToggleTask(task.id)}
              id={`tv-task-${task.id}`}
            />
            <label
              htmlFor={`tv-task-${task.id}`}
              className={`flex-1 text-sm cursor-pointer ${
                task.completed
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {task.title}
            </label>
            {task.dueDate && (
              <span className="text-xs text-muted-foreground hidden sm:block">
                {new Date(task.dueDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            )}
            <Badge
              variant="outline"
              className={`text-xs ${priorityColor[task.priority]}`}
            >
              {task.priority}
            </Badge>
            <button
              type="button"
              data-ocid={`todo.delete_button.${i + 1}`}
              onClick={() => onDeleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              aria-label="Delete task"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
