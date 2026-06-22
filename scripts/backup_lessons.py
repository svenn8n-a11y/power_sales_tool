#!/usr/bin/env python3
"""
Sichert die komplette Tabelle `lessons` aus Supabase als JSON-Datei.
Vor jedem schreibenden Import ausfuehren.

Voraussetzung:
  pip install supabase python-dotenv
  Academy/App/.env.local muss NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY enthalten.

Ausfuehren:
  python3 backup_lessons.py
"""

import json
import sys
from pathlib import Path
from datetime import datetime
from dotenv import dotenv_values
from supabase import create_client

SCRIPT_DIR = Path(__file__).parent
APP_DIR = SCRIPT_DIR.parent / "App"
ENV_FILE = APP_DIR / ".env.local"
BACKUP_DIR = SCRIPT_DIR.parent / "backups"


def load_env():
    env = dotenv_values(ENV_FILE)
    url = env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        print("FEHLER: NEXT_PUBLIC_SUPABASE_URL oder SUPABASE_SERVICE_ROLE_KEY fehlt in .env.local")
        sys.exit(1)
    return url, key


def main():
    print("=== Backup der Tabelle 'lessons' ===")
    url, key = load_env()
    client = create_client(url, key)

    rows = []
    page = 0
    page_size = 1000
    while True:
        start = page * page_size
        end = start + page_size - 1
        resp = client.table("lessons").select("*").range(start, end).execute()
        batch = resp.data or []
        rows.extend(batch)
        if len(batch) < page_size:
            break
        page += 1

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    out = BACKUP_DIR / f"lessons_backup_{stamp}.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)

    print(f"  {len(rows)} Zeilen gesichert.")
    print(f"  Datei: {out}")
    print("  -> Wiederherstellung: Zeilen aus dieser Datei per Upsert zuruecksspielen.")


if __name__ == "__main__":
    main()
