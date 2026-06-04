import * as React from "react";
import { format, parseISO } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BEHAVIORS } from "@/lib/metrics";

function Pill({ label, value, unit }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
      {label} <span className="font-semibold text-foreground">{value}</span>
      {unit ? ` ${unit}` : ""}
    </span>
  );
}

function Score({ label, value, color }) {
  return (
    <div className="text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold tabular-nums" style={{ color }}>
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function HistoryList({ entries, onEdit, onDelete }) {
  if (!entries.length) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          No entries yet. Head to <strong>Today</strong> to log your first day.
        </CardContent>
      </Card>
    );
  }

  // Most recent first.
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      {sorted.map((e) => (
        <Card key={e.date}>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5">
              <div className="min-w-[88px]">
                <p className="font-semibold">
                  {format(parseISO(e.date), "MMM d")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(parseISO(e.date), "yyyy · EEE")}
                </p>
              </div>
              <Score label="Energy" value={e.energy} color="#10b981" />
              <Score label="Mood" value={e.mood} color="#3b82f6" />
            </div>

            <div className="flex flex-1 flex-wrap gap-1.5">
              {BEHAVIORS.map((m) => (
                <Pill
                  key={m.key}
                  label={m.label}
                  value={e[m.key]}
                  unit={m.unit}
                />
              ))}
            </div>

            <div className="flex gap-2 sm:flex-col">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onEdit(e)}
                title="Edit this day"
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(e.date)}
                title="Delete this day"
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </div>
          </CardContent>
          {e.notes && (
            <CardContent className="pt-0 text-sm text-muted-foreground">
              “{e.notes}”
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
