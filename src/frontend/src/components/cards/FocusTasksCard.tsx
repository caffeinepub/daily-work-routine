import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { StudyTask } from "../../types/study";

interface FocusTasksCardProps {
  tasks: StudyTask[];
  onAdd: (title: string, subject: string) => Promise<void>;
  onToggle: (taskId: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  defaultSubject: string;
}

export function FocusTasksCard({
  tasks,
  onAdd,
  onToggle,
  onDelete,
  defaultSubject,
}: FocusTasksCardProps) {
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      await onAdd(newTitle.trim(), defaultSubject);
      setNewTitle("");
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (id: string) => {
    setPendingId(id);
    try {
      await onToggle(id);
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setPendingId(id);
    try {
      await onDelete(id);
    } finally {
      setPendingId(null);
    }
  };

  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <Card
      data-ocid="focus_tasks.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          Today's Focus Tasks
        </CardTitle>
        <p className="text-[11px] text-muted-foreground">
          {done.length}/{tasks.length} completed
        </p>
      </CardHeader>
      <CardContent className="space-y-1">
        {tasks.length === 0 && (
          <div
            data-ocid="focus_tasks.empty_state"
            className="text-center py-4 text-muted-foreground text-xs"
          >
            No tasks yet. Add your first!
          </div>
        )}

        {pending.map((task, idx) => (
          <div
            key={task.localId}
            data-ocid={`focus_tasks.item.${idx + 1}`}
            className="flex items-center gap-2.5 group py-1.5"
          >
            {pendingId === task.localId ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground flex-shrink-0" />
            ) : (
              <Checkbox
                data-ocid={`focus_tasks.checkbox.${idx + 1}`}
                checked={false}
                onCheckedChange={() => handleToggle(task.localId)}
                className="flex-shrink-0"
              />
            )}
            <span className="text-xs text-foreground flex-1 leading-tight">
              {task.title}
            </span>
            <button
              type="button"
              data-ocid={`focus_tasks.delete_button.${idx + 1}`}
              onClick={() => handleDelete(task.localId)}
              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive transition-all text-muted-foreground"
              aria-label="Delete task"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}

        {done.length > 0 && (
          <div className="pt-2 mt-1 border-t border-border">
            {done.map((task, idx) => (
              <div
                key={task.localId}
                data-ocid={`focus_tasks.done.item.${idx + 1}`}
                className="flex items-center gap-2.5 group py-1.5"
              >
                <Checkbox
                  data-ocid={`focus_tasks.done.checkbox.${idx + 1}`}
                  checked={true}
                  onCheckedChange={() => handleToggle(task.localId)}
                  className="flex-shrink-0 opacity-50"
                />
                <span className="text-xs text-muted-foreground line-through flex-1">
                  {task.title}
                </span>
                <button
                  type="button"
                  data-ocid={`focus_tasks.done.delete_button.${idx + 1}`}
                  onClick={() => handleDelete(task.localId)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive transition-all text-muted-foreground"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add task */}
        <div className="flex gap-2 pt-2 border-t border-border mt-2">
          <Input
            data-ocid="focus_tasks.input"
            placeholder="Add a task..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="h-7 text-xs"
          />
          <Button
            data-ocid="focus_tasks.add_button"
            size="sm"
            className="h-7 w-7 p-0 flex-shrink-0"
            onClick={handleAdd}
            disabled={adding || !newTitle.trim()}
          >
            {adding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
