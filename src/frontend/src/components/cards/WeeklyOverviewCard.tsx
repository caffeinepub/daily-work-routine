import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Area,
  AreaChart,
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

interface WeeklyOverviewCardProps {
  data: WeeklyDay[];
  targetHours: number;
}

const TOOLTIP_STYLE = {
  borderRadius: "8px",
  border: "1px solid oklch(0.905 0.012 245)",
  fontSize: "12px",
};

export function WeeklyOverviewCard({
  data,
  targetHours,
}: WeeklyOverviewCardProps) {
  const totalHours = data.reduce((s, d) => s + d.hours, 0);
  const avgHours =
    data.length > 0 ? (totalHours / data.length).toFixed(1) : "0";

  return (
    <Card
      data-ocid="weekly_overview.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">
            Weekly Overview
          </CardTitle>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Avg / day</p>
            <p className="text-base font-bold text-foreground">{avgHours}h</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[140px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
            >
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="oklch(0.49 0.22 262)"
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor="oklch(0.49 0.22 262)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "oklch(0.52 0.015 265)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "oklch(0.52 0.015 265)" }}
                axisLine={false}
                tickLine={false}
                domain={[0, Math.max(targetHours + 2, 10)]}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(val: number) => [`${val}h`, "Study"]}
              />
              <Area
                type="monotone"
                dataKey="hours"
                stroke="oklch(0.49 0.22 262)"
                strokeWidth={2}
                fill="url(#blueGrad)"
                dot={{ r: 3, fill: "oklch(0.49 0.22 262)", strokeWidth: 0 }}
                activeDot={{
                  r: 5,
                  fill: "oklch(0.49 0.22 262)",
                  strokeWidth: 0,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border">
          <div>
            <p className="text-[11px] text-muted-foreground">Total this week</p>
            <p className="text-sm font-bold text-primary">
              {totalHours.toFixed(1)}h
            </p>
          </div>
          <div className="ml-auto">
            <p className="text-[11px] text-muted-foreground">Target / day</p>
            <p className="text-sm font-bold text-foreground">{targetHours}h</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
