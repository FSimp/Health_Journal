import * as React from "react";
import { format } from "date-fns";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { BEHAVIORS, GROUPS, OUTCOMES } from "@/lib/metrics";

function defaultsFor(date) {
  const entry = { date };
  for (const m of [...OUTCOMES, ...BEHAVIORS]) {
    entry[m.key] = m.default;
  }
  entry.notes = "";
  return entry;
}

// A single metric input — slider (with live value) or numeric stepper.
function MetricField({ metric, value, onChange }) {
  const Icon = metric.icon;
  const isSlider = metric.type === "slider";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-muted-foreground">
          {Icon && <Icon className="size-4 text-primary" />}
          {metric.label}
          {metric.optional && (
            <span className="text-xs text-muted-foreground/60">(optional)</span>
          )}
        </Label>
        {isSlider ? (
          <span className="tabular-nums text-sm font-semibold text-foreground">
            {value}
            <span className="text-muted-foreground">/{metric.max}</span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">{metric.unit}</span>
        )}
      </div>

      {isSlider ? (
        <Slider
          min={metric.min}
          max={metric.max}
          step={metric.step}
          value={[Number(value) || metric.min]}
          onValueChange={([v]) => onChange(v)}
        />
      ) : (
        <Input
          type="number"
          inputMode="decimal"
          min={metric.min}
          max={metric.max}
          step={metric.step}
          value={value === null || value === undefined ? "" : value}
          placeholder={metric.optional ? "—" : "0"}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      )}
    </div>
  );
}

export default function EntryForm({ initialEntry, onSaved }) {
  const today = format(new Date(), "yyyy-MM-dd");
  const [entry, setEntry] = React.useState(
    initialEntry || defaultsFor(today)
  );
  const [saving, setSaving] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    if (initialEntry) setEntry(initialEntry);
  }, [initialEntry]);

  function set(key, value) {
    setEntry((prev) => ({ ...prev, [key]: value }));
    setSavedAt(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      // Strip empty optional fields so they don't pollute correlations.
      const payload = { ...entry };
      for (const key of Object.keys(payload)) {
        if (payload[key] === "") delete payload[key];
      }
      const saved = await api.saveEntry(payload);
      setSavedAt(new Date());
      onSaved?.(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Outcomes — the headline metrics */}
      <Card className="overflow-hidden border-primary/20">
        <div className="bg-gradient-to-r from-primary/15 via-primary/5 to-transparent">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">How are you today?</CardTitle>
                <CardDescription>
                  The outcomes we're trying to understand.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="date" className="text-muted-foreground">
                  Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  className="w-auto"
                  value={entry.date}
                  max={today}
                  onChange={(e) => set("date", e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
        </div>
        <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
          {OUTCOMES.map((m) => (
            <MetricField
              key={m.key}
              metric={m}
              value={entry[m.key] ?? m.default}
              onChange={(v) => set(m.key, v)}
            />
          ))}
        </CardContent>
      </Card>

      {/* Behaviours grouped by area of life */}
      <div className="grid gap-6 lg:grid-cols-2">
        {GROUPS.map((group) => {
          const metrics = BEHAVIORS.filter((m) => m.group === group);
          if (!metrics.length) return null;
          return (
            <Card key={group}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{group}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5">
                {metrics.map((m) => (
                  <MetricField
                    key={m.key}
                    metric={m}
                    value={entry[m.key] ?? m.default}
                    onChange={(v) => set(m.key, v)}
                  />
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Notes & symptoms</CardTitle>
          <CardDescription>
            Anything notable — headaches, big events, what you ate, how you slept.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={3}
            placeholder="Felt foggy in the afternoon, skipped lunch, long walk after dinner…"
            value={entry.notes || ""}
            onChange={(e) => set("notes", e.target.value)}
          />
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-destructive">Couldn't save: {error}</p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? (
            <Loader2 className="animate-spin" />
          ) : savedAt ? (
            <Check />
          ) : null}
          {savedAt ? "Saved" : "Save entry"}
        </Button>
        <span className="text-sm text-muted-foreground">
          One entry per day — saving again updates today's.
        </span>
      </div>
    </form>
  );
}
