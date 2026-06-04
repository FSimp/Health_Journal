"""Correlation analytics for the health journal.

We compute the Pearson correlation coefficient between each *behavior* field
(sleep, exercise, caffeine, ...) and each *outcome* field (energy, mood) across
all journal entries. This surfaces which behaviours track with feeling good or
bad. Correlation is not causation, but it's a useful nudge for self-experiments.
"""

import math

# Outcome metrics we are trying to explain.
OUTCOMES = ["energy", "mood"]

# Behaviour / input fields that plausibly influence energy and mood.
# (label is used by the frontend; "good" hints the expected healthy direction.)
BEHAVIORS = [
    {"key": "sleep_hours", "label": "Sleep (hours)"},
    {"key": "sleep_quality", "label": "Sleep quality"},
    {"key": "exercise_minutes", "label": "Exercise (min)"},
    {"key": "water", "label": "Water (glasses)"},
    {"key": "caffeine", "label": "Caffeine (cups)"},
    {"key": "alcohol", "label": "Alcohol (units)"},
    {"key": "nutrition_quality", "label": "Nutrition quality"},
    {"key": "stress", "label": "Stress"},
    {"key": "screen_time", "label": "Screen time (hrs)"},
    {"key": "outdoors_minutes", "label": "Time outdoors (min)"},
    {"key": "meditation_minutes", "label": "Meditation (min)"},
    {"key": "social", "label": "Social connection"},
    {"key": "weight", "label": "Weight"},
]


def _pearson(xs, ys):
    """Pearson correlation of two equal-length numeric lists, or None."""
    n = len(xs)
    if n < 3:
        return None
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    cov = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys))
    var_x = sum((x - mean_x) ** 2 for x in xs)
    var_y = sum((y - mean_y) ** 2 for y in ys)
    denom = math.sqrt(var_x * var_y)
    if denom == 0:
        return None
    return cov / denom


def _paired_numbers(entries, key_a, key_b):
    """Collect (a, b) pairs where both fields are present and numeric."""
    xs, ys = [], []
    for e in entries:
        a, b = e.get(key_a), e.get(key_b)
        if isinstance(a, (int, float)) and isinstance(b, (int, float)):
            xs.append(float(a))
            ys.append(float(b))
    return xs, ys


def correlations(entries):
    """Return correlation results grouped by outcome.

    {
      "energy": [ {key, label, r, n, strength}, ... sorted by |r| desc ],
      "mood":   [ ... ]
    }
    """
    result = {}
    for outcome in OUTCOMES:
        rows = []
        for behavior in BEHAVIORS:
            xs, ys = _paired_numbers(entries, behavior["key"], outcome)
            r = _pearson(xs, ys)
            if r is None:
                continue
            rows.append({
                "key": behavior["key"],
                "label": behavior["label"],
                "r": round(r, 3),
                "n": len(xs),
                "strength": _strength(r),
            })
        rows.sort(key=lambda row: abs(row["r"]), reverse=True)
        result[outcome] = rows
    return result


def _strength(r):
    a = abs(r)
    if a >= 0.6:
        return "strong"
    if a >= 0.3:
        return "moderate"
    if a >= 0.1:
        return "weak"
    return "negligible"


def summary(entries):
    """High-level stats for the dashboard header cards."""
    def avg(key, last_n=None):
        vals = [e[key] for e in entries if isinstance(e.get(key), (int, float))]
        if last_n is not None:
            vals = vals[-last_n:]
        return round(sum(vals) / len(vals), 1) if vals else None

    return {
        "total_entries": len(entries),
        "avg_energy": avg("energy"),
        "avg_mood": avg("mood"),
        "avg_energy_recent": avg("energy", last_n=7),
        "avg_mood_recent": avg("mood", last_n=7),
        "avg_sleep": avg("sleep_hours"),
    }
