#!/usr/bin/env python3
"""
Importiert die 1.500 JSON-Szenarien aus training-lessons/ nach Supabase.
Bettet die Szenarien in das content-JSONB-Feld der bestehenden Lessons ein.

Voraussetzung:
  pip install supabase python-dotenv
  .env.local muss NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY enthalten.

Ausführen:
  python3 import_scenarios.py [--dry-run]
"""

import json
import os
import sys
import glob
from pathlib import Path
from dotenv import dotenv_values

# Pfade
SCRIPT_DIR = Path(__file__).parent
APP_DIR = SCRIPT_DIR.parent / "App"
TRAINING_LESSONS_DIR = SCRIPT_DIR.parent.parent / "training-lessons"
ENV_FILE = APP_DIR / ".env.local"


def load_env():
    env = dotenv_values(ENV_FILE)
    url = env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        print("FEHLER: NEXT_PUBLIC_SUPABASE_URL oder SUPABASE_SERVICE_ROLE_KEY fehlt in .env.local")
        sys.exit(1)
    return url, key


def load_all_scenarios():
    """Lädt alle JSON-Dateien aus training-lessons/ und gibt ein Dict {objection_id: data} zurück."""
    scenarios_by_id = {}
    pattern = str(TRAINING_LESSONS_DIR / "**" / "*.json")
    files = glob.glob(pattern, recursive=True)

    if not files:
        print(f"FEHLER: Keine JSON-Dateien gefunden in {TRAINING_LESSONS_DIR}")
        sys.exit(1)

    print(f"  {len(files)} JSON-Dateien gefunden.")

    for filepath in sorted(files):
        with open(filepath, encoding="utf-8") as f:
            data = json.load(f)
        obj_id = data.get("objection_id", "").upper()
        if obj_id:
            scenarios_by_id[obj_id] = data

    return scenarios_by_id


def run(dry_run=False):
    print("=== Szenarien-Import nach Supabase ===")
    print(f"  Modus: {'DRY-RUN (kein Schreiben)' if dry_run else 'LIVE'}")
    print(f"  Quelle: {TRAINING_LESSONS_DIR}")

    url, key = load_env()

    from supabase import create_client
    sb = create_client(url, key)

    # Alle Szenarien laden
    print("\n[1] Lade Szenarien...")
    scenarios = load_all_scenarios()
    print(f"  {len(scenarios)} Einwände geladen (P001–P{max(int(k[1:]) for k in scenarios):03d})")

    # Alle Lessons aus Supabase holen
    print("\n[2] Lade Lessons aus Supabase...")
    result = sb.table("lessons").select("id, slug, content").execute()
    lessons = result.data
    print(f"  {len(lessons)} Lessons gefunden.")

    # Matching: P001 → slug beginnt mit 'p001'
    matched = 0
    skipped = 0
    errors = 0

    print("\n[3] Matche und importiere...")

    for lesson in lessons:
        slug = lesson["slug"]
        # Slug-Prefix extrahieren: p001_zu_teuer → P001
        parts = slug.split("_")
        if not parts[0].startswith("p") or not parts[0][1:].isdigit():
            skipped += 1
            continue

        obj_id = parts[0].upper()  # p001 → P001
        scenario_data = scenarios.get(obj_id)

        if not scenario_data:
            skipped += 1
            continue

        # Bestehendes content-Feld mergen
        existing_content = lesson.get("content") or {}
        if isinstance(existing_content, str):
            try:
                existing_content = json.loads(existing_content)
            except Exception:
                existing_content = {}

        updated_content = {
            **existing_content,
            "scenarios": scenario_data.get("scenarios", []),
            "scenario_meta": {
                "objection_id": scenario_data.get("objection_id"),
                "objection_text": scenario_data.get("objection_text"),
                "category": scenario_data.get("category"),
                "total_scenarios": len(scenario_data.get("scenarios", [])),
            }
        }

        if dry_run:
            print(f"  [DRY] {slug}: würde {len(scenario_data.get('scenarios', []))} Szenarien einbetten")
            matched += 1
            continue

        try:
            sb.table("lessons").update({"content": updated_content}).eq("id", lesson["id"]).execute()
            print(f"  ✓ {slug}: {len(scenario_data.get('scenarios', []))} Szenarien importiert")
            matched += 1
        except Exception as e:
            print(f"  ✗ {slug}: FEHLER — {e}")
            errors += 1

    print(f"\n=== Zusammenfassung ===")
    print(f"  Importiert: {matched}")
    print(f"  Übersprungen (kein Match): {skipped}")
    print(f"  Fehler: {errors}")

    if not dry_run and matched > 0:
        print(f"\nFertig. {matched} Lessons mit Szenarien angereichert.")


if __name__ == "__main__":
    dry = "--dry-run" in sys.argv
    run(dry_run=dry)
