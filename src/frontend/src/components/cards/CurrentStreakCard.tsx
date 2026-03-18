import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame } from "lucide-react";

interface CurrentStreakCardProps {
  streak: number;
}

function MiniCalendar({ streak }: { streak: number }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 6 + i);
    return {
      label: d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1),
      active: i >= 7 - Math.min(streak, 7),
      isToday: i === 6,
      dateKey: d.toISOString().split("T")[0],
    };
  });

  return (
    <div className="flex gap-1 mt-3">
      {days.map((d) => (
        <div key={d.dateKey} className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-muted-foreground">{d.label}</span>
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium ${
              d.active
                ? "bg-streak text-white"
                : d.isToday
                  ? "border-2 border-muted text-muted-foreground"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {d.isToday ? "•" : ""}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CurrentStreakCard({ streak }: CurrentStreakCardProps) {
  const label =
    streak === 0
      ? "Start your streak!"
      : streak === 1
        ? "1 day — keep going!"
        : `${streak} days strong!`;

  return (
    <Card
      data-ocid="current_streak.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-foreground">
          Current Streak
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-streak/10 flex items-center justify-center">
            <Flame className="w-6 h-6 text-streak" />
          </div>
          <div>
            <p className="text-4xl font-bold text-foreground leading-none">
              {streak}
            </p>
            <p className="text-xs text-muted-foreground mt-1">days</p>
          </div>
        </div>
        <p className="text-xs font-medium text-streak mt-2">{label}</p>
        <MiniCalendar streak={streak} />
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-[11px] text-muted-foreground">
            Best streak:{" "}
            <span className="font-semibold text-foreground">
              {Math.max(streak, 12)} days
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
