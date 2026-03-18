import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface WeeklyDay {
  day: string;
  hours: number;
  sessions: number;
}

interface ProgressViewProps {
  weeklyData: WeeklyDay[];
  streak: number;
}

export function ProgressView({ weeklyData, streak }: ProgressViewProps) {
  const totalHours = weeklyData.reduce((s, d) => s + d.hours, 0);
  const totalSessions = weeklyData.reduce((s, d) => s + d.sessions, 0);

  return (
    <div data-ocid="progress.page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Weekly Progress</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your study analytics this week
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Total Hours",
            value: `${totalHours.toFixed(1)}h`,
            color: "text-primary",
          },
          {
            label: "Total Sessions",
            value: totalSessions,
            color: "text-success",
          },
          {
            label: "Day Streak",
            value: `${streak} days`,
            color: "text-streak",
          },
        ].map((stat) => (
          <Card key={stat.label} className="card-shadow">
            <CardContent className="pt-5">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Study Hours / Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyData}
                  margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="oklch(0.49 0.22 262)"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="oklch(0.49 0.22 262)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip formatter={(v: number) => [`${v}h`, "Hours"]} />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="oklch(0.49 0.22 262)"
                    strokeWidth={2}
                    fill="url(#pGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Sessions / Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyData}
                  margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
                >
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip formatter={(v: number) => [v, "Sessions"]} />
                  <Bar
                    dataKey="sessions"
                    fill="oklch(0.72 0.20 142)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
