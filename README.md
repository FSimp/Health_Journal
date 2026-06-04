# Health Journal 🌿

A local-first daily health journal that helps you **correlate your behaviours and
choices with how you actually feel** — your energy and mood. Log your day in a
few seconds, then watch the dashboard reveal which habits track with feeling
good (or bad).

- **Frontend:** React + Vite + Tailwind + [shadcn/ui](https://ui.shadcn.com) components, charts via Recharts
- **Backend:** Flask REST API
- **Storage:** a plain JSON file on disk (`backend/data/entries.json`) — your data persists across restarts and never leaves your machine
- **One command to run everything.**

---

## Quick start

You need **Node 18+** and **Python 3.10+** installed. Then, from this folder:

```bash
npm run dev
```

That's it. The first run automatically:

1. installs the frontend dependencies,
2. creates a Python virtual environment and installs the backend dependencies,
3. starts **both** servers together.

Then open **http://localhost:5173**.

> Press `Ctrl+C` once to stop both the frontend and the backend.

If you'd rather install dependencies up front without starting the app:

```bash
npm run setup
```

---

## What it tracks

**Outcomes** (the things we're trying to explain): **Energy** and **Mood**.

**Behaviours / inputs** that plausibly drive them, grouped into four areas:

| Body | Diet | Mind | Life |
|------|------|------|------|
| Sleep hours | Water | Stress | Social connection |
| Sleep quality | Nutrition quality | Meditation | Time outdoors |
| Exercise | Caffeine | Screen time | |
| Weight (optional) | Alcohol | | |

Plus a free-text **notes & symptoms** field for anything that doesn't fit a number.

## Insights

The **Insights** tab computes the [Pearson correlation](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient)
between every behaviour and each outcome across all your entries, and ranks them
by strength. It also charts your energy & mood over time. Correlation isn't
causation — treat the strongest links as hypotheses worth testing on yourself.

(You need at least 3 days of data before correlations appear.)

---

## Project layout

```
backend/            Flask API + file storage + correlation engine
  app.py            REST endpoints
  storage.py        atomic JSON file persistence
  analytics.py      Pearson correlations + summary stats
  data/             your entries.json lives here (git-ignored)
frontend/           Vite + React + Tailwind + shadcn UI
  src/components/   EntryForm, Dashboard, HistoryList + ui/ primitives
  src/lib/          api client, metric definitions, helpers
scripts/            zero-dependency Node launchers (dev / setup)
```

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/entries` | list all entries |
| POST | `/api/entries` | create/update an entry (one per date) |
| DELETE | `/api/entries/<date>` | delete a day |
| GET | `/api/insights` | summary stats + correlations |

---

_Note: the old Flask/Webpack template files (`templates/`, `run.py`,
`configurations.py`) from the original repo are unrelated to this app and can be
removed if you don't need them._
