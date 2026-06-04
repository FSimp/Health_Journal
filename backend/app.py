"""Flask backend for the Health Journal.

Exposes a small JSON REST API. Data is persisted to a file on disk via
storage.py, so journal entries survive after the process exits.

Run directly:  python app.py   (serves on http://127.0.0.1:5000)
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

import analytics
import storage

app = Flask(__name__)
CORS(app)  # allow the Vite dev server (and packaged frontend) to call the API


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/schema")
def schema():
    """Expose the field definitions so the frontend stays in sync."""
    return jsonify({
        "outcomes": analytics.OUTCOMES,
        "behaviors": analytics.BEHAVIORS,
    })


@app.get("/api/entries")
def get_entries():
    return jsonify(storage.list_entries())


@app.get("/api/entries/<date>")
def get_one(date):
    entry = storage.get_entry(date)
    if entry is None:
        return jsonify({"error": "not found"}), 404
    return jsonify(entry)


@app.post("/api/entries")
def create_or_update():
    payload = request.get_json(silent=True) or {}
    if not payload.get("date"):
        return jsonify({"error": "field 'date' is required"}), 400
    saved = storage.upsert_entry(payload)
    return jsonify(saved), 200


@app.delete("/api/entries/<date>")
def delete(date):
    deleted = storage.delete_entry(date)
    if not deleted:
        return jsonify({"error": "not found"}), 404
    return jsonify({"deleted": date})


@app.get("/api/insights")
def insights():
    entries = storage.list_entries()
    return jsonify({
        "summary": analytics.summary(entries),
        "correlations": analytics.correlations(entries),
    })


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
