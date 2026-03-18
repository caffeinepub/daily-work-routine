import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus } from "lucide-react";
import { useState } from "react";
import type { StudySession } from "../../types/study";

const SUBJECT_COLORS: Record<string, string> = {
  "Web Development": "bg-primary/10 text-primary",
  "Computer Science": "bg-purple-100 text-purple-700",
  Mathematics: "bg-amber-100 text-amber-700",
  Architecture: "bg-teal-100 text-teal-700",
  Programming: "bg-green-100 text-green-700",
  default: "bg-muted text-muted-foreground",
};

function subjectColor(subject: string) {
  return SUBJECT_COLORS[subject] ?? SUBJECT_COLORS.default;
}

interface StudySessionsCardProps {
  sessions: StudySession[];
  onAddSession: (session: Omit<StudySession, "id">) => void;
}

export function StudySessionsCard({
  sessions,
  onAddSession,
}: StudySessionsCardProps) {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const todaySessions = sessions.filter((s) => s.date === todayStr);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    startTime: "09:00",
    endTime: "10:00",
  });

  const handleAdd = () => {
    if (!form.title.trim() || !form.subject.trim()) return;
    const [sh, sm] = form.startTime.split(":").map(Number);
    const [eh, em] = form.endTime.split(":").map(Number);
    const duration = Math.max(0, eh * 60 + em - (sh * 60 + (sm ?? 0)));
    onAddSession({
      title: form.title,
      subject: form.subject,
      startTime: form.startTime,
      endTime: form.endTime,
      duration,
      date: todayStr ?? "",
    });
    setForm({ title: "", subject: "", startTime: "09:00", endTime: "10:00" });
    setOpen(false);
  };

  return (
    <Card
      data-ocid="study_sessions.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold text-foreground">
              Study Sessions
            </CardTitle>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {today.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                data-ocid="study_sessions.add.open_modal_button"
                size="sm"
                variant="outline"
                className="h-7 gap-1 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Session
              </Button>
            </DialogTrigger>
            <DialogContent
              data-ocid="study_sessions.dialog"
              className="sm:max-w-sm"
            >
              <DialogHeader>
                <DialogTitle>Log Study Session</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="space-y-1.5">
                  <Label>Title</Label>
                  <Input
                    data-ocid="study_sessions.title.input"
                    placeholder="e.g. React Hooks deep dive"
                    value={form.title}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Subject</Label>
                  <Input
                    data-ocid="study_sessions.subject.input"
                    placeholder="e.g. Web Development"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subject: e.target.value }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Start Time</Label>
                    <Input
                      data-ocid="study_sessions.start.input"
                      type="time"
                      value={form.startTime}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, startTime: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>End Time</Label>
                    <Input
                      data-ocid="study_sessions.end.input"
                      type="time"
                      value={form.endTime}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, endTime: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  data-ocid="study_sessions.cancel.button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="study_sessions.submit.button"
                  size="sm"
                  onClick={handleAdd}
                >
                  Log Session
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {todaySessions.length === 0 ? (
          <div
            data-ocid="study_sessions.empty_state"
            className="text-center py-6 text-muted-foreground text-sm"
          >
            No sessions logged today.
            <br />
            <span className="text-xs">Click "Log Session" to get started.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {todaySessions.map((session, idx) => (
              <div
                key={session.id}
                data-ocid={`study_sessions.item.${idx + 1}`}
                className="flex items-start gap-3 py-2 border-l-2 border-primary pl-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-foreground truncate">
                      {session.title}
                    </p>
                    <Badge
                      className={`text-[10px] px-1.5 py-0 h-4 border-0 font-medium ${subjectColor(session.subject)}`}
                    >
                      {session.subject}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {session.startTime} – {session.endTime} ·{" "}
                    <span className="font-medium">{session.duration} min</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
