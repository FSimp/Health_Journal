import * as React from "react";
import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Battery, LineChart as LineChartIcon, Smile, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: accent }}
      />
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className="grid size-11 place-items-center rounded-lg"
          style={{ background: `${accent}22`, color: accent }}
        >
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold tabular-nums">{value ?? "—"}</p>
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card/95 px-3 py-2 text-sm shadow-md backdrop-blur">
      <p className="mb-1 font-medium">
        {(() => {
          try {
            return format(parseISO(label), "EEE, MMM d");
          } catch {
            return label;
          }
        })()}
      </p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span
            className="inline-block size-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="capitalize text-muted-foreground">{p.name}:</span>
          <span className="font-semibold tabular-nums">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

function CorrelationList({ rows }) {
  if (!rows?.length) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Not enough data yet. Log at least 3 days to see correlations.
      </p>
    );
  }
  // Map r in [-1, 1] to a color: green positive, red negative.
  const color = (r) => (r >= 0 ? "#10b981" : "#ef4444");

  const chartData = rows.map((row) => ({
    ...row,
    // BarChart needs a value; we keep sign for direction.
    value: row.r,
  }));

  return (
    <div className="space-y-6">
      <ResponsiveContainer width="100%" height={Math.max(220, rows.length * 34)}>
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ left: 12, right: 24, top: 4, bottom: 4 }}
        >
          <CartesianGrid horizontal={false} strokeOpacity={0.12} />
          <XAxis
            type="number"
            domain={[-1, 1]}
            ticks={[-1, -0.5, 0, 0.5, 1]}
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="rounded-lg border bg-card/95 px-3 py-2 text-sm shadow-md backdrop-blur">
                  <p className="font-medium">{payload[0].payload.label}</p>
                  <p className="text-muted-foreground">
                    r = {payload[0].payload.r} ({payload[0].payload.strength},{" "}
                    n={payload[0].payload.n})
                  </p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="value" radius={[4, 4, 4, 4]} barSize={18}>
            {chartData.map((row) => (
              <Cell key={row.key} fill={color(row.r)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-muted-foreground">
        Bars to the right mean the behaviour rises with the outcome; bars to the
        left mean it falls. Longer bars = stronger link. Correlation isn't
        causation — treat these as hypotheses to test.
      </p>
    </div>
  );
}

export default function Dashboard({ entries, insights }) {
  const summary = insights?.summary || {};
  const correlations = insights?.correlations || {};

  const trend = entries.map((e) => ({
    date: e.date,
    energy: e.energy,
    mood: e.mood,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={LineChartIcon}
          label="Entries logged"
          value={summary.total_entries}
          accent="#a855f7"
        />
        <StatCard
          icon={Battery}
          label="Avg energy (7d)"
          value={summary.avg_energy_recent}
          sub={summary.avg_energy ? `all-time ${summary.avg_energy}` : null}
          accent="#10b981"
        />
        <StatCard
          icon={Smile}
          label="Avg mood (7d)"
          value={summary.avg_mood_recent}
          sub={summary.avg_mood ? `all-time ${summary.avg_mood}` : null}
          accent="#3b82f6"
        />
        <StatCard
          icon={TrendingUp}
          label="Avg sleep"
          value={summary.avg_sleep ? `${summary.avg_sleep}h` : null}
          accent="#f59e0b"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Energy & mood over time</CardTitle>
          <CardDescription>Your two headline metrics, day by day.</CardDescription>
        </CardHeader>
        <CardContent>
          {trend.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No entries yet — log your first day to see the trend.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trend} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gEnergy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeOpacity={0.12} vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => {
                    try {
                      return format(parseISO(d), "MMM d");
                    } catch {
                      return d;
                    }
                  }}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  minTickGap={24}
                />
                <YAxis
                  domain={[0, 10]}
                  ticks={[0, 2, 4, 6, 8, 10]}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="energy"
                  name="energy"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#gEnergy)"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="mood"
                  name="mood"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#gMood)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What's linked to how you feel?</CardTitle>
          <CardDescription>
            How strongly each behaviour correlates with your energy and mood.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="energy">
            <TabsList>
              <TabsTrigger value="energy">
                <Battery /> Energy
              </TabsTrigger>
              <TabsTrigger value="mood">
                <Smile /> Mood
              </TabsTrigger>
            </TabsList>
            <TabsContent value="energy">
              <CorrelationList rows={correlations.energy} />
            </TabsContent>
            <TabsContent value="mood">
              <CorrelationList rows={correlations.mood} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
