import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp } from "lucide-react";

interface DailyProgressCardProps {
  studyMinutes: number; // minutes studied today
  targetHours: number; // daily target in hours
  tasksCompleted: number;
  totalTasks: number;
}

export function DailyProgressCard({
  studyMinutes,
  targetHours,
  tasksCompleted,
  totalTasks,
}: DailyProgressCardProps) {
  const targetMinutes = targetHours * 60;
  const studyProgress = Math.min(
    100,
    Math.round((studyMinutes / targetMinutes) * 100),
  );
  const taskProgress =
    totalTasks > 0 ? Math.round((tasksCompleted / totalTasks) * 100) : 0;
  const studyHours = Math.floor(studyMinutes / 60);
  const studyMins = studyMinutes % 60;

  return (
    <Card
      data-ocid="daily_progress.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">
            Daily Progress
          </CardTitle>
          <div className="flex items-center gap-1.5 text-xs text-success font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>On track</span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Study Time */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-foreground">
              Study Time
            </span>
            <span className="text-xs text-muted-foreground">
              {studyHours}h {studyMins}m
              <span className="text-muted-foreground/60">
                {" "}
                / {targetHours}h goal
              </span>
            </span>
          </div>
          <div className="relative">
            <Progress
              data-ocid="daily_progress.study_time.bar"
              value={studyProgress}
              className="h-2.5 bg-accent"
              style={
                {
                  "--progress-color": "oklch(0.49 0.22 262)",
                } as React.CSSProperties
              }
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[11px] text-muted-foreground">
              {studyProgress}% complete
            </span>
            <span className="text-[11px] text-primary font-medium">
              {Math.max(0, targetHours - Math.floor(studyMinutes / 60))}h
              remaining
            </span>
          </div>
        </div>

        {/* Tasks */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-foreground">
              Tasks Completed
            </span>
            <span className="text-xs text-muted-foreground">
              {tasksCompleted}
              <span className="text-muted-foreground/60"> / {totalTasks}</span>
            </span>
          </div>
          <div className="relative">
            <Progress
              data-ocid="daily_progress.tasks.bar"
              value={taskProgress}
              className="h-2.5 bg-accent"
              style={
                {
                  "--progress-color": "oklch(0.72 0.20 142)",
                } as React.CSSProperties
              }
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[11px] text-muted-foreground">
              {taskProgress}% done
            </span>
            <span className="text-[11px] text-success font-medium">
              {totalTasks - tasksCompleted} left
            </span>
          </div>
        </div>

        {/* Big metric */}
        <div className="flex items-end gap-2 pt-1 border-t border-border">
          <span className="text-3xl font-bold text-foreground">
            {studyProgress}%
          </span>
          <span className="text-sm text-muted-foreground mb-1">
            daily goal achieved
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
