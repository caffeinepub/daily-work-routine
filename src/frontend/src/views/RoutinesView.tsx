import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useActor } from "@/hooks/useActor";
import {
  CheckSquare,
  Dumbbell,
  Moon,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type CategoryId = "tasks" | "exercise" | "prayer" | "routines";

interface RoutineItem {
  localId: string;
  backendId: string | null;
  name: string;
  timeOfDay: string;
  targetMinutes: number;
  targetSeconds: number;
  category: CategoryId;
  completedToday: boolean;
}

interface RoutineMeta {
  category: CategoryId;
  targetMinutes: number;
  targetSeconds: number;
}

const META_KEY = "studysync-routine-meta";

function loadMeta(): Record<string, RoutineMeta> {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveMeta(meta: Record<string, RoutineMeta>) {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

const CATEGORIES: {
  id: CategoryId;
  label: string;
  Icon: React.ElementType;
  colorClass: string;
  headerClass: string;
  progressClass: string;
}[] = [
  {
    id: "tasks",
    label: "Tasks",
    Icon: CheckSquare,
    colorClass: "text-blue-600",
    headerClass: "from-blue-50 to-white border-blue-100",
    progressClass: "bg-blue-500",
  },
  {
    id: "exercise",
    label: "Exercise",
    Icon: Dumbbell,
    colorClass: "text-emerald-600",
    headerClass: "from-emerald-50 to-white border-emerald-100",
    progressClass: "bg-emerald-500",
  },
  {
    id: "prayer",
    label: "Prayer / Namaz",
    Icon: Moon,
    colorClass: "text-violet-600",
    headerClass: "from-violet-50 to-white border-violet-100",
    progressClass: "bg-violet-500",
  },
  {
    id: "routines",
    label: "Regular Routines",
    Icon: RefreshCw,
    colorClass: "text-amber-600",
    headerClass: "from-amber-50 to-white border-amber-100",
    progressClass: "bg-amber-500",
  },
];

const todayStr = () => new Date().toISOString().split("T")[0] ?? "";

const DEFAULT_ROUTINES: Omit<RoutineItem, "backendId" | "completedToday">[] = [
  {
    localId: "d-t1",
    name: "Complete daily report",
    timeOfDay: "09:00",
    targetMinutes: 15,
    targetSeconds: 0,
    category: "tasks",
  },
  {
    localId: "d-t2",
    name: "Check emails",
    timeOfDay: "08:00",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "tasks",
  },
  {
    localId: "d-e1",
    name: "Morning walk",
    timeOfDay: "07:00",
    targetMinutes: 30,
    targetSeconds: 0,
    category: "exercise",
  },
  {
    localId: "d-e2",
    name: "Stretching",
    timeOfDay: "07:30",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "exercise",
  },
  {
    localId: "d-p1",
    name: "Fajr",
    timeOfDay: "05:30",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "prayer",
  },
  {
    localId: "d-p2",
    name: "Dhuhr",
    timeOfDay: "13:00",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "prayer",
  },
  {
    localId: "d-p3",
    name: "Asr",
    timeOfDay: "16:30",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "prayer",
  },
  {
    localId: "d-p4",
    name: "Maghrib",
    timeOfDay: "19:00",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "prayer",
  },
  {
    localId: "d-p5",
    name: "Isha",
    timeOfDay: "21:00",
    targetMinutes: 10,
    targetSeconds: 0,
    category: "prayer",
  },
  {
    localId: "d-r1",
    name: "Read a book",
    timeOfDay: "21:30",
    targetMinutes: 20,
    targetSeconds: 0,
    category: "routines",
  },
  {
    localId: "d-r2",
    name: "Drink water",
    timeOfDay: "08:00",
    targetMinutes: 1,
    targetSeconds: 0,
    category: "routines",
  },
];

function formatTime(minutes: number, seconds: number): string {
  const parts: string[] = [];
  if (minutes > 0) parts.push(`${minutes} min`);
  parts.push(`${String(seconds).padStart(2, "0")} sec`);
  return parts.join(" ");
}

interface AddRoutineDialogProps {
  categoryId: CategoryId;
  onAdd: (item: Omit<RoutineItem, "backendId" | "completedToday">) => void;
}

function AddRoutineDialog({ categoryId, onAdd }: AddRoutineDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("");
  const [minutes, setMinutes] = useState("10");
  const [seconds, setSeconds] = useState("0");

  const handleSubmit = () => {
    if (!name.trim()) return;
    const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    onAdd({
      localId,
      name: name.trim(),
      timeOfDay: timeOfDay || "08:00",
      targetMinutes: Number(minutes) || 0,
      targetSeconds: Math.min(59, Number(seconds) || 0),
      category: categoryId,
    });
    setName("");
    setTimeOfDay("");
    setMinutes("10");
    setSeconds("0");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-2 border-dashed"
          data-ocid="routines.add_button"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Routine
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="routines.dialog">
        <DialogHeader>
          <DialogTitle>Add New Routine</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="routine-name">Name</Label>
            <Input
              id="routine-name"
              placeholder="e.g. Morning Meditation"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-ocid="routines.input"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="routine-time">Time of Day</Label>
            <Input
              id="routine-time"
              type="time"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              data-ocid="routines.time.input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="routine-min">Target Minutes</Label>
              <Input
                id="routine-min"
                type="number"
                min="0"
                max="999"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                data-ocid="routines.minutes.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="routine-sec">Target Seconds</Label>
              <Input
                id="routine-sec"
                type="number"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                data-ocid="routines.seconds.input"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-ocid="routines.cancel_button"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} data-ocid="routines.submit_button">
            Add Routine
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface CategoryCardProps {
  category: (typeof CATEGORIES)[number];
  items: RoutineItem[];
  onToggle: (localId: string) => void;
  onDelete: (localId: string) => void;
  onAdd: (item: Omit<RoutineItem, "backendId" | "completedToday">) => void;
}

function CategoryCard({
  category,
  items,
  onToggle,
  onDelete,
  onAdd,
}: CategoryCardProps) {
  const completed = items.filter((i) => i.completedToday).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const { Icon } = category;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className={`border bg-gradient-to-b ${category.headerClass} shadow-card overflow-hidden`}
      >
        <CardHeader className="pb-3 pt-4 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-white shadow-xs">
                <Icon className={`w-4 h-4 ${category.colorClass}`} />
              </div>
              <h3 className="font-semibold text-foreground text-sm">
                {category.label}
              </h3>
            </div>
            <Badge variant="secondary" className="text-xs font-medium">
              {completed} / {total} completed
            </Badge>
          </div>
          <div className="mt-3 space-y-1">
            <Progress value={pct} className="h-1.5" />
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-1">
          <AnimatePresence initial={false}>
            {items.map((item, idx) => (
              <motion.div
                key={item.localId}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                data-ocid={`routines.item.${idx + 1}`}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  item.completedToday
                    ? "bg-muted/60"
                    : "bg-white/80 hover:bg-white"
                } border border-border/50`}
              >
                <Checkbox
                  checked={item.completedToday}
                  onCheckedChange={() => onToggle(item.localId)}
                  data-ocid={`routines.checkbox.${idx + 1}`}
                  className="flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      item.completedToday
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {item.name}
                  </p>
                  {item.timeOfDay && (
                    <p className="text-xs text-muted-foreground">
                      {item.timeOfDay}
                    </p>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={`text-xs flex-shrink-0 ${category.colorClass} border-current/30`}
                >
                  {formatTime(item.targetMinutes, item.targetSeconds)}
                </Badge>
                <button
                  type="button"
                  onClick={() => onDelete(item.localId)}
                  data-ocid={`routines.delete_button.${idx + 1}`}
                  className="flex-shrink-0 text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
                  aria-label="Delete routine"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {items.length === 0 && (
            <div
              data-ocid="routines.empty_state"
              className="text-center py-4 text-muted-foreground text-sm"
            >
              No routines yet. Add one below.
            </div>
          )}

          <AddRoutineDialog categoryId={category.id} onAdd={onAdd} />
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function RoutinesView() {
  const { actor, isFetching } = useActor();
  const [items, setItems] = useState<RoutineItem[]>(() =>
    DEFAULT_ROUTINES.map((d) => ({
      ...d,
      backendId: null,
      completedToday: false,
    })),
  );
  const [loaded, setLoaded] = useState(false);

  // Load from backend + local storage on mount
  useEffect(() => {
    if (isFetching || loaded) return;

    const meta = loadMeta();
    const today = todayStr();

    if (!actor) {
      // Apply any saved completions from localStorage
      const savedCompletions: string[] = JSON.parse(
        localStorage.getItem("studysync-routine-completions") ?? "[]",
      );
      setItems((prev) =>
        prev.map((i) => ({
          ...i,
          completedToday: savedCompletions.includes(i.localId),
        })),
      );
      setLoaded(true);
      return;
    }

    Promise.all([actor.getRoutines(), actor.getRoutineCompletions(today)])
      .then(([routines, completions]) => {
        const completedIds = new Set(completions.map(String));
        const backendItems: RoutineItem[] = routines.map((r) => {
          const id = String(r.id);
          const m = meta[id] ?? {
            category: "routines" as CategoryId,
            targetMinutes: 10,
            targetSeconds: 0,
          };
          return {
            localId: `be-${id}`,
            backendId: id,
            name: r.name,
            timeOfDay: r.timeOfDay,
            targetMinutes: m.targetMinutes,
            targetSeconds: m.targetSeconds,
            category: m.category,
            completedToday: completedIds.has(id),
          };
        });
        // Merge: if backend has items, use backend items + default items not in backend
        if (backendItems.length > 0) {
          setItems(backendItems);
        } else {
          // Use defaults with saved completions from localStorage
          const savedCompletions: string[] = JSON.parse(
            localStorage.getItem("studysync-routine-completions") ?? "[]",
          );
          setItems((prev) =>
            prev.map((i) => ({
              ...i,
              completedToday: savedCompletions.includes(i.localId),
            })),
          );
        }
        setLoaded(true);
      })
      .catch(() => {
        setLoaded(true);
      });
  }, [actor, isFetching, loaded]);

  const handleAdd = async (
    newItem: Omit<RoutineItem, "backendId" | "completedToday">,
  ) => {
    const item: RoutineItem = {
      ...newItem,
      backendId: null,
      completedToday: false,
    };
    setItems((prev) => [...prev, item]);

    if (actor) {
      try {
        const backendId = await actor.createRoutine(
          newItem.name,
          newItem.timeOfDay,
        );
        const id = String(backendId);
        const meta = loadMeta();
        meta[id] = {
          category: newItem.category,
          targetMinutes: newItem.targetMinutes,
          targetSeconds: newItem.targetSeconds,
        };
        saveMeta(meta);
        setItems((prev) =>
          prev.map((i) =>
            i.localId === newItem.localId
              ? { ...i, backendId: id, localId: `be-${id}` }
              : i,
          ),
        );
      } catch (e) {
        console.error("createRoutine failed", e);
      }
    } else {
      // Save meta by localId
      const meta = loadMeta();
      meta[newItem.localId] = {
        category: newItem.category,
        targetMinutes: newItem.targetMinutes,
        targetSeconds: newItem.targetSeconds,
      };
      saveMeta(meta);
    }
    toast.success("Routine added!");
  };

  const handleToggle = async (localId: string) => {
    const item = items.find((i) => i.localId === localId);
    if (!item) return;
    const nowCompleted = !item.completedToday;
    setItems((prev) =>
      prev.map((i) =>
        i.localId === localId ? { ...i, completedToday: nowCompleted } : i,
      ),
    );
    // Save completions to localStorage for offline persistence
    const completions: string[] = JSON.parse(
      localStorage.getItem("studysync-routine-completions") ?? "[]",
    );
    const updated = nowCompleted
      ? [...completions.filter((c) => c !== localId), localId]
      : completions.filter((c) => c !== localId);
    localStorage.setItem(
      "studysync-routine-completions",
      JSON.stringify(updated),
    );

    if (actor && item.backendId && nowCompleted) {
      try {
        await actor.markRoutineComplete(BigInt(item.backendId), todayStr());
      } catch (e) {
        console.error("markRoutineComplete failed", e);
      }
    }
  };

  const handleDelete = async (localId: string) => {
    const item = items.find((i) => i.localId === localId);
    if (!item) return;
    setItems((prev) => prev.filter((i) => i.localId !== localId));
    if (actor && item.backendId) {
      try {
        await actor.deleteRoutine(BigInt(item.backendId));
      } catch (e) {
        console.error("deleteRoutine failed", e);
      }
    }
    toast.success("Routine removed.");
  };

  const totalCompleted = items.filter((i) => i.completedToday).length;
  const totalItems = items.length;
  const overallPct =
    totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Daily Routines</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track your daily habits across all categories
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground mb-1">
            Overall: {totalCompleted} / {totalItems}
          </p>
          <div className="w-32">
            <Progress value={overallPct} className="h-2" />
          </div>
          <p className="text-xs font-semibold text-primary mt-1">
            {overallPct}% done
          </p>
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATEGORIES.map((cat) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            items={items.filter((i) => i.category === cat.id)}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onAdd={handleAdd}
          />
        ))}
      </div>
    </div>
  );
}
