import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import type { TimeBlock } from "../types";

interface TimelineCardProps {
  blocks: TimeBlock[];
  onAddBlock: (block: Omit<TimeBlock, "id">) => void;
  onDeleteBlock: (id: string) => void;
  compact?: boolean;
}

const HOURS = Array.from({ length: 11 }, (_, i) => i + 8);

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function formatHour(h: number): string {
  return h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`;
}

const DAY_START = 8 * 60;
const DAY_END = 18 * 60;
const DAY_DURATION = DAY_END - DAY_START;

export function TimelineCard({
  blocks,
  onAddBlock,
  onDeleteBlock,
  compact = false,
}: TimelineCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [color, setColor] = useState<TimeBlock["color"]>("blue");

  const handleAdd = () => {
    if (title.trim() && start && end) {
      onAddBlock({
        title: title.trim(),
        startTime: start,
        endTime: end,
        color,
      });
      setTitle("");
      setStart("09:00");
      setEnd("10:00");
      setOpen(false);
    }
  };

  const hourHeight = compact ? 32 : 48;
  const totalHeight = HOURS.length * hourHeight;

  return (
    <div className="flex flex-col gap-3 h-full">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            data-ocid="timeline.open_modal_button"
            size="sm"
            className="h-8 self-start"
          >
            <Plus size={14} className="mr-1" /> New Block
          </Button>
        </DialogTrigger>
        <DialogContent data-ocid="timeline.dialog">
          <DialogHeader>
            <DialogTitle>Add Time Block</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label htmlFor="block-title">Title</Label>
              <Input
                data-ocid="timeline.input"
                id="block-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep Work Session"
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="block-start">Start Time</Label>
                <Input
                  id="block-start"
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="block-end">End Time</Label>
                <Input
                  id="block-end"
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="block-color">Color</Label>
              <Select
                value={color}
                onValueChange={(v) => setColor(v as TimeBlock["color"])}
              >
                <SelectTrigger
                  data-ocid="timeline.select"
                  id="block-color"
                  className="mt-1"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="orange">Orange</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="purple">Purple</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button data-ocid="timeline.submit_button" onClick={handleAdd}>
              Add Block
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="overflow-y-auto flex-1">
        <div className="relative" style={{ height: totalHeight }}>
          {HOURS.map((h, i) => (
            <div
              key={h}
              className="absolute w-full flex items-start"
              style={{ top: i * hourHeight, height: hourHeight }}
            >
              <span className="text-xs text-muted-foreground w-12 shrink-0 pt-0.5">
                {formatHour(h)}
              </span>
              <div className="flex-1 border-t border-border" />
            </div>
          ))}

          {blocks.map((block, i) => {
            const startMin = timeToMinutes(block.startTime);
            const endMin = timeToMinutes(block.endTime);
            const topPct = ((startMin - DAY_START) / DAY_DURATION) * 100;
            const heightPct = ((endMin - startMin) / DAY_DURATION) * 100;

            return (
              <div
                key={block.id}
                data-ocid={`timeline.item.${i + 1}`}
                className={`absolute left-12 right-0 rounded-md px-2 py-1 time-block-${block.color} group`}
                style={{
                  top: `${topPct}%`,
                  height: `${Math.max(heightPct, 5)}%`,
                  minHeight: 28,
                }}
              >
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">
                      {block.title}
                    </p>
                    <p className="text-xs opacity-70">
                      {block.startTime}–{block.endTime}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-ocid={`timeline.delete_button.${i + 1}`}
                    onClick={() => onDeleteBlock(block.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    aria-label="Delete block"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
