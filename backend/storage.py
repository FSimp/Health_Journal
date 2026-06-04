"""File-based persistence for the health journal.

Entries are stored as a single JSON file on disk so the data survives after the
program exits. The store is intentionally simple (no database) and is safe for
single-user local use. Writes are atomic (write-to-temp then replace) so an
interrupted write cannot corrupt the data file.
"""

import json
import os
import tempfile
import threading
from datetime import datetime

# Data lives next to this file in ./data/entries.json
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DATA_FILE = os.path.join(DATA_DIR, "entries.json")

# A process-wide lock keeps concurrent requests from racing on the file.
_lock = threading.Lock()


def _ensure_store():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        _write_all([])


def _read_all():
    _ensure_store()
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as fh:
            return json.load(fh)
    except (json.JSONDecodeError, FileNotFoundError):
        return []


def _write_all(entries):
    """Atomically replace the data file."""
    os.makedirs(DATA_DIR, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(dir=DATA_DIR, suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(entries, fh, indent=2, ensure_ascii=False)
        os.replace(tmp_path, DATA_FILE)
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def list_entries():
    """Return all entries sorted by date ascending."""
    with _lock:
        entries = _read_all()
    return sorted(entries, key=lambda e: e.get("date", ""))


def get_entry(date):
    with _lock:
        for entry in _read_all():
            if entry.get("date") == date:
                return entry
    return None


def upsert_entry(entry):
    """Insert or update the entry for a given date (one entry per day)."""
    date = entry.get("date")
    if not date:
        raise ValueError("entry requires a 'date'")

    with _lock:
        entries = _read_all()
        now = datetime.utcnow().isoformat() + "Z"
        existing = next((e for e in entries if e.get("date") == date), None)
        if existing:
            existing.update(entry)
            existing["updated_at"] = now
            saved = existing
        else:
            entry["created_at"] = now
            entry["updated_at"] = now
            entries.append(entry)
            saved = entry
        _write_all(entries)
    return saved


def delete_entry(date):
    with _lock:
        entries = _read_all()
        remaining = [e for e in entries if e.get("date") != date]
        deleted = len(remaining) != len(entries)
        if deleted:
            _write_all(remaining)
    return deleted
