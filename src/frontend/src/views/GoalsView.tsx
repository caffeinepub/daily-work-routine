import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Target } from "lucide-react";
import type { StudyTargetLocal, StudyTask } from "../types/study";

interface GoalsViewProps {
  target: StudyTargetLocal;
  tasks: StudyTask[];
}

export function GoalsView({ target, tasks }: GoalsViewProps) {
  const completed = tasks.filter((t) => t.completed).length;
  const progress =
    tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div data-ocid="goals.page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Daily Goals</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your daily study objectives
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              Study Target
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {target.dailyHours}h
            </p>
            <p className="text-xs text-muted-foreground mt-1">per day goal</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {target.focusSubjects.map((sub) => (
                <span
                  key={sub}
                  className="text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium"
                >
                  {sub}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Task Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{progress}%</p>
            <p className="text-xs text-muted-foreground mt-1">
              {completed} of {tasks.length} tasks done
            </p>
            <Progress value={progress} className="mt-3 h-2" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
