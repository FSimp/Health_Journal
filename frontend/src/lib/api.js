// Thin wrapper around the Flask JSON API. All calls go through the Vite proxy
// (/api -> http://127.0.0.1:5000) in dev.

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  listEntries: () => request("/entries"),
  saveEntry: (entry) =>
    request("/entries", { method: "POST", body: JSON.stringify(entry) }),
  deleteEntry: (date) => request(`/entries/${date}`, { method: "DELETE" }),
  insights: () => request("/insights"),
};
