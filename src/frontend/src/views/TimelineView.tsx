import { motion } from "motion/react";
import { TimelineCard } from "../components/TimelineCard";
import type { TimeBlock } from "../types";

interface TimelineViewProps {
  blocks: TimeBlock[];
  onAddBlock: (block: Omit<TimeBlock, "id">) => void;
  onDeleteBlock: (id: string) => void;
}

export function TimelineView({
  blocks,
  onAddBlock,
  onDeleteBlock,
}: TimelineViewProps) {
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-card border border-border rounded-xl shadow-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-foreground">Daily Timeline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{dateStr}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm time-block-blue inline-block" />
            Work
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm time-block-orange inline-block" />
            Meetings
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm time-block-green inline-block" />
            Break
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm time-block-purple inline-block" />
            Other
          </div>
        </div>
      </div>
      <div style={{ height: 560 }}>
        <TimelineCard
          blocks={blocks}
          onAddBlock={onAddBlock}
          onDeleteBlock={onDeleteBlock}
        />
      </div>
    </motion.div>
  );
}
