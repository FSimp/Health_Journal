import * as React from "react";
import { Activity, BarChart3, CalendarDays, Heart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Dashboard from "@/components/Dashboard";
import EntryForm from "@/components/EntryForm";
import HistoryList from "@/components/HistoryList";
import { api } from "@/lib/api";

export default function App() {
  const [entries, setEntries] = React.useState([]);
  const [insights, setInsights] = React.useState(null);
  const [tab, setTab] = React.useState("today");
  const [editing, setEditing] = React.useState(null);
  const [loaded, setLoaded] = React.useState(false);
  const [offline, setOffline] = React.useState(false);

  const refresh = React.useCallback(async () => {
    try {
      const [list, ins] = await Promise.all([api.listEntries(), api.insights()]);
      setEntries(list);
      setInsights(ins);
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  function handleSaved() {
    setEditing(null);
    refresh();
    setTab("dashboard");
  }

  const handleEdit = (entry) => {
    setEditing(entry);
    setTab("today");
  };

  async function handleDelete(date) {
    await api.deleteEntry(date);
    refresh();
  }

  return (
    <div className="min-h-screen app-backdrop">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <header className="mb-8 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
            <Heart className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Health Journal</h1>
            <p className="text-sm text-muted-foreground">
              Track what you do — discover what moves your energy & mood.
            </p>
          </div>
        </header>

        {offline && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Can't reach the backend. Make sure it's running (it starts
            automatically with <code>npm run dev</code>).
          </div>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-grid">
            <TabsTrigger value="today">
              <CalendarDays /> Today
            </TabsTrigger>
            <TabsTrigger value="dashboard">
              <BarChart3 /> Insights
            </TabsTrigger>
            <TabsTrigger value="history">
              <Activity /> History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="today">
            <EntryForm
              key={editing?.date || "new"}
              initialEntry={editing}
              onSaved={handleSaved}
            />
          </TabsContent>

          <TabsContent value="dashboard">
            {loaded && <Dashboard entries={entries} insights={insights} />}
          </TabsContent>

          <TabsContent value="history">
            <HistoryList
              entries={entries}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </TabsContent>
        </Tabs>

        <footer className="mt-12 text-center text-xs text-muted-foreground">
          Data is stored locally in <code>backend/data/entries.json</code>.
        </footer>
      </div>
    </div>
  );
}
