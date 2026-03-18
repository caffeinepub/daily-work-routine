import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import type { StudySession } from "../types/study";

interface CalendarViewProps {
  sessions: StudySession[];
}

export function CalendarView({ sessions }: CalendarViewProps) {
  const [selected, setSelected] = useState<Date | undefined>(new Date());

  const selectedStr = selected?.toISOString().split("T")[0];
  const daySessions = sessions.filter((s) => s.date === selectedStr);

  return (
    <div data-ocid="calendar.page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Calendar</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review your study schedule
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="card-shadow">
          <CardContent className="pt-5 flex justify-center">
            <Calendar
              data-ocid="calendar.calendar"
              mode="single"
              selected={selected}
              onSelect={setSelected}
              className="rounded-md"
            />
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              {selected?.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }) ?? "Select a date"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {daySessions.length === 0 ? (
              <p
                data-ocid="calendar.empty_state"
                className="text-sm text-muted-foreground"
              >
                No sessions on this day.
              </p>
            ) : (
              <div className="space-y-2">
                {daySessions.map((s, i) => (
                  <div
                    key={s.id}
                    data-ocid={`calendar.session.item.${i + 1}`}
                    className="flex items-center gap-3 p-2 rounded-lg bg-muted"
                  >
                    <div className="w-1 h-full min-h-[32px] rounded bg-primary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {s.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {s.startTime} – {s.endTime} · {s.subject}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
