#!/usr/bin/env python3
"""
Importiert die 12 Level-1-Lessons aus training-lessons/level_1/ nach Supabase.
Schreibt pro Datei einen Upsert in die Tabelle `lessons` (onConflict slug).
Die 4 Items landen verbindlich unter content.items (das Frontend liest content.items).

Voraussetzung:
  pip install supabase python-dotenv
  Academy/App/.env.local muss NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY enthalten.

Ausfuehren:
  python3 import_level1.py            # LIVE (schreibt)
  python3 import_level1.py --dry-run  # zeigt nur, was importiert wuerde
"""

import json
import sys
import glob
from pathlib import Path
from dotenv import dotenv_values

SCRIPT_DIR = Path(__file__).parent
APP_DIR = SCRIPT_DIR.parent / "App"
LEVEL1_DIR = SCRIPT_DIR.parent.parent / "training-lessons" / "level_1"
ENV_FILE = APP_DIR / ".env.local"


def load_env():
    env = dotenv_values(ENV_FILE)
    url = env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        print("FEHLER: NEXT_PUBLIC_SUPABASE_URL oder SUPABASE_SERVICE_ROLE_KEY fehlt in .env.local")
        sys.exit(1)
    return url, key


def load_lesson_files():
    pattern = str(LEVEL1_DIR / "l1_k*.json")
    files = sorted(glob.glob(pattern))
    if not files:
        print(f"FEHLER: Keine Lesson-Dateien gefunden in {LEVEL1_DIR}")
        sys.exit(1)
    return files


def build_row(data):
    slug = data.get("slug")
    title = data.get("title")
    category = data.get("category")
    items = data.get("items", [])

    if not slug:
        raise ValueError("Feld 'slug' fehlt")
    if not isinstance(items, list):
        raise ValueError("Feld 'items' ist keine Liste")

    content = {
        "tile_group": data.get("tile_group"),
        "industry": data.get("industry"),
        "product": data.get("product"),
        "source_objection": data.get("source_objection"),
        "channel_note": data.get("channel_note"),
        "items": items,
    }

    return {
        "slug": slug,
        "title": title,
        "level": 1,
        "category": category,
        "content": content,
        "disg_matrix": None,
    }, len(items)


def run(dry_run=False):
    print("=== Level-1-Import nach Supabase ===")
    print(f"  Modus: {'DRY-RUN (kein Schreiben)' if dry_run else 'LIVE'}")
    print(f"  Quelle: {LEVEL1_DIR}")

    url, key = load_env()

    from supabase import create_client
    sb = create_client(url, key)

    files = load_lesson_files()
    print(f"\n[1] {len(files)} Lesson-Dateien gefunden.")

    lessons_ok = 0
    items_total = 0
    errors = 0

    print("\n[2] Verarbeite Lessons...")

    for filepath in files:
        name = Path(filepath).name
        try:
            with open(filepath, encoding="utf-8") as f:
                data = json.load(f)
        except Exception as e:
            print(f"  x {name}: JSON nicht lesbar - {e}")
            errors += 1
            continue

        try:
            row, item_count = build_row(data)
        except Exception as e:
            print(f"  x {name}: ungueltige Struktur - {e}")
            errors += 1
            continue

        if dry_run:
            print(f"  [DRY] {row['slug']}: '{row['title']}' "
                  f"(category={row['category']}, tile_group={row['content']['tile_group']}, "
                  f"{item_count} Items -> content.items)")
            lessons_ok += 1
            items_total += item_count
            continue

        try:
            sb.table("lessons").upsert(row, on_conflict="slug").execute()
            print(f"  + {row['slug']}: '{row['title']}' ({item_count} Items)")
            lessons_ok += 1
            items_total += item_count
        except Exception as e:
            print(f"  x {row['slug']}: FEHLER beim Upsert - {e}")
            errors += 1

    print("\n=== Zusammenfassung ===")
    print(f"  Lessons {'(simuliert) ' if dry_run else ''}: {lessons_ok}")
    print(f"  Items gesamt: {items_total}")
    print(f"  Fehler: {errors}")

    if not dry_run and lessons_ok > 0:
        print(f"\nFertig. {lessons_ok} Lessons mit insgesamt {items_total} Items importiert.")


if __name__ == "__main__":
    dry = "--dry-run" in sys.argv
    run(dry_run=dry)
