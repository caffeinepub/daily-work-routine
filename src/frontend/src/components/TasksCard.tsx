import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Task } from "../types";

interface TasksCardProps {
  tasks: Task[];
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  limit?: number;
}

const priorityColor: Record<Task["priority"], string> = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};

export function TasksCard({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  limit,
}: TasksCardProps) {
  const [newTask, setNewTask] = useState("");
  const [search, setSearch] = useState("");

  const filtered = tasks
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    .slice(0, limit);

  const handleAdd = () => {
    if (newTask.trim()) {
      onAddTask(newTask.trim());
      setNewTask("");
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex gap-2">
        <Input
          data-ocid="todo.input"
          placeholder="Add a new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          className="h-8 text-sm"
        />
        <Button
          data-ocid="todo.add_button"
          size="sm"
          onClick={handleAdd}
          className="h-8 px-3 shrink-0"
        >
          <Plus size={14} />
        </Button>
      </div>

      <div className="relative">
        <Search
          size={13}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          data-ocid="tasks.search_input"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 pl-8 text-sm"
        />
      </div>

      <div
        className="flex flex-col gap-1.5 overflow-y-auto flex-1"
        data-ocid="todo.list"
      >
        {filtered.length === 0 && (
          <p
            className="text-sm text-muted-foreground text-center py-4"
            data-ocid="todo.empty_state"
          >
            No tasks found
          </p>
        )}
        {filtered.map((task, i) => (
          <div
            key={task.id}
            data-ocid={`todo.item.${i + 1}`}
            className="group flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Checkbox
              data-ocid={`todo.checkbox.${i + 1}`}
              checked={task.completed}
              onCheckedChange={() => onToggleTask(task.id)}
              id={`task-${task.id}`}
            />
            <label
              htmlFor={`task-${task.id}`}
              className={`flex-1 text-sm cursor-pointer leading-snug ${
                task.completed
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {task.title}
            </label>
            <Badge
              variant="outline"
              className={`text-xs px-1.5 py-0 ${priorityColor[task.priority]}`}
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
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
