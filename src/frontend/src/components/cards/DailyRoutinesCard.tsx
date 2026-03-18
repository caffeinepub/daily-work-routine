import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Circle, Clock, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../../hooks/useActor";

interface Routine {
  id: string;
  name: string;
  time: string;
}

const ROUTINES_KEY = "studysync-routines";
const DEFAULT_ROUTINES: Routine[] = [
  { id: "default-1", name: "Morning Walk", time: "06:30" },
  { id: "default-2", name: "Breakfast", time: "08:00" },
  { id: "default-3", name: "Evening Exercise", time: "18:00" },
];

function getTodayKey() {
  return `studysync-completions-${new Date().toISOString().split("T")[0]}`;
}

function loadRoutines(): Routine[] {
  try {
    const raw = localStorage.getItem(ROUTINES_KEY);
    if (raw) return JSON.parse(raw) as Routine[];
  } catch {}
  return DEFAULT_ROUTINES;
}

function saveRoutines(routines: Routine[]) {
  localStorage.setItem(ROUTINES_KEY, JSON.stringify(routines));
}

function loadCompletions(): Set<string> {
  try {
    const raw = localStorage.getItem(getTodayKey());
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {}
  return new Set();
}

function saveCompletions(completions: Set<string>) {
  localStorage.setItem(getTodayKey(), JSON.stringify([...completions]));
}

export function DailyRoutinesCard() {
  const [routines, setRoutines] = useState<Routine[]>(loadRoutines);
  const [completions, setCompletions] = useState<Set<string>>(loadCompletions);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTime, setNewTime] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { actor } = useActor();

  useEffect(() => {
    saveRoutines(routines);
  }, [routines]);

  useEffect(() => {
    saveCompletions(completions);
  }, [completions]);

  // Sync routines from backend on mount
  useEffect(() => {
    if (!actor) return;
    actor
      .getRoutines()
      .then((backendRoutines) => {
        if (backendRoutines.length > 0) {
          const mapped: Routine[] = backendRoutines.map((r) => ({
            id: String(r.id),
            name: r.name,
            time: r.timeOfDay,
          }));
          setRoutines(mapped);
        }
      })
      .catch(() => {});

    const today = new Date().toISOString().split("T")[0] ?? "";
    actor
      .getRoutineCompletions(today)
      .then((ids) => {
        setCompletions(new Set(ids.map(String)));
      })
      .catch(() => {});
  }, [actor]);

  const toggleCompletion = useCallback(
    (id: string) => {
      setCompletions((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
          toast.success("Routine marked complete! ✅");
        }
        return next;
      });

      if (actor) {
        const today = new Date().toISOString().split("T")[0] ?? "";
        actor
          .markRoutineComplete(BigInt(id.replace("default-", "0")), today)
          .catch(() => {});
      }
    },
    [actor],
  );

  const addRoutine = useCallback(() => {
    if (!newName.trim()) return;
    const id = `local-${Date.now()}`;
    const routine: Routine = { id, name: newName.trim(), time: newTime };
    setRoutines((prev) => [...prev, routine]);

    if (actor) {
      actor
        .createRoutine(newName.trim(), newTime)
        .then((backendId) => {
          setRoutines((prev) =>
            prev.map((r) =>
              r.id === id ? { ...r, id: String(backendId) } : r,
            ),
          );
        })
        .catch(() => {});
    }

    setNewName("");
    setNewTime("");
    setShowForm(false);
    toast.success("Routine added!");
  }, [newName, newTime, actor]);

  const deleteRoutine = useCallback(
    (id: string) => {
      setRoutines((prev) => prev.filter((r) => r.id !== id));
      setCompletions((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });

      if (actor && !id.startsWith("default-") && !id.startsWith("local-")) {
        actor.deleteRoutine(BigInt(id)).catch(() => {});
      }
    },
    [actor],
  );

  const completedCount = routines.filter((r) => completions.has(r.id)).length;
  const progress =
    routines.length > 0
      ? Math.round((completedCount / routines.length) * 100)
      : 0;

  return (
    <Card className="card-shadow" data-ocid="routines.card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-semibold">
              Today's Routines
            </CardTitle>
            <Badge
              variant="secondary"
              className="text-xs font-medium bg-primary/10 text-primary border-0"
            >
              {completedCount}/{routines.length}
            </Badge>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-primary"
            onClick={() => setShowForm((v) => !v)}
            data-ocid="routines.open_modal_button"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add
          </Button>
        </div>

        {/* Progress bar */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            {progress === 100
              ? "All done for today! 🎉"
              : `${completedCount} of ${routines.length} completed`}
          </p>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Add Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 mb-3 p-2.5 bg-accent/40 rounded-lg border border-border">
                <Input
                  placeholder="Routine name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addRoutine()}
                  className="h-8 text-sm flex-1"
                  data-ocid="routines.input"
                />
                <Input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="h-8 text-sm w-28"
                  data-ocid="routines.time_input"
                />
                <Button
                  size="sm"
                  className="h-8 px-3"
                  onClick={addRoutine}
                  disabled={!newName.trim()}
                  data-ocid="routines.submit_button"
                >
                  Add
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Routine List */}
        <div className="space-y-1.5">
          <AnimatePresence initial={false}>
            {routines.length === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-muted-foreground text-center py-4"
                data-ocid="routines.empty_state"
              >
                No routines yet. Add your first one!
              </motion.p>
            )}
            {routines.map((routine, idx) => {
              const done = completions.has(routine.id);
              return (
                <motion.div
                  key={routine.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8, height: 0 }}
                  transition={{ duration: 0.18, delay: idx * 0.03 }}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-accent/30 transition-colors group cursor-pointer"
                  onMouseEnter={() => setHoveredId(routine.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => toggleCompletion(routine.id)}
                  data-ocid={`routines.item.${idx + 1}`}
                >
                  <button
                    type="button"
                    className="shrink-0 focus:outline-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCompletion(routine.id);
                    }}
                    data-ocid={`routines.checkbox.${idx + 1}`}
                  >
                    {done ? (
                      <CheckCircle2
                        className="h-4.5 w-4.5 text-success"
                        style={{ height: 18, width: 18 }}
                      />
                    ) : (
                      <Circle
                        className="h-4.5 w-4.5 text-muted-foreground"
                        style={{ height: 18, width: 18 }}
                      />
                    )}
                  </button>

                  <span
                    className={`flex-1 text-sm font-medium transition-all ${
                      done
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {routine.name}
                  </span>

                  {routine.time && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-5 font-mono text-muted-foreground border-border"
                    >
                      <Clock className="h-2.5 w-2.5 mr-0.5" />
                      {routine.time}
                    </Badge>
                  )}

                  <AnimatePresence>
                    {hoveredId === routine.id && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.12 }}
                        type="button"
                        className="shrink-0 p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRoutine(routine.id);
                        }}
                        data-ocid={`routines.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
