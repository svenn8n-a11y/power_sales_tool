# Sales Dojo / AKADEMIE

Interne Sales-Training-App für die Workwear-Einwandbehandlung. Die App trainiert Verkaufsgespräche adaptiv nach DISG-Persönlichkeitstypen und führt den Nutzer durch ein Level-System mit Gamification. Dieses Dokument beschreibt das vollständige Aufsetzen und Deployment – eine fremde IT-Abteilung kann das Projekt allein anhand dieser README in Betrieb nehmen.

**GitHub:** `svenn8n-a11y/power_sales_tool`
**Die Next.js-App liegt im Unterordner `App/`.**

---

## 1. Projektübersicht

Sales Dojo wandelt passives Verkaufswissen in aktive Gesprächs-Skills um. Statt PDFs und Videos durchläuft der Nutzer simulierte Verkaufssituationen und bekommt Feedback, das auf seinen Persönlichkeitstyp zugeschnitten ist.

**Level-System:**

| Level | Fokus |
|-------|-------|
| **Level 1** | Typ-Erkennung – Szene erkennen und dem passenden DISG-Typ zuordnen |
| **Level 2** | Pitch – den passenden Verkaufspitch formulieren |
| **Level 3** | Einwandbehandlung – auf reale Einwände reagieren (Szenarien-basiert) |
| **Level 4** | Closing – das Gespräch zum Abschluss bringen |

**Gamification:**

- **XP** – Erfahrungspunkte für Fortschritt und Level-Aufstieg
- **Practice Points (PP)** – Punkte fürs Üben, getrennt von XP
- **Streaks** – Belohnung für regelmäßiges, tägliches Training
- **Badges** – Auszeichnungen für Meilensteine
- **Spaced Repetition** – Wiederholung schwacher Inhalte zum optimalen Zeitpunkt

**Admin-Bereich:** User-Tracking, Fortschritts-Übersicht und Nutzerverwaltung unter `/admin`.

---

## 2. Tech-Stack

| Komponente | Technologie |
|-----------|-------------|
| **Frontend / Framework** | Next.js 16 (App Router, React Server Components, React 19) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`) |
| **Backend / DB** | Supabase (PostgreSQL + Auth + Row Level Security) |
| **KI** | OpenAI API (über `ai` / `@ai-sdk/openai`) |
| **Icons** | Lucide React |
| **Content-Import** | Python 3 (Import-Scripts) |
| **Dev-Port** | **3002** |

> Hinweis: Die ältere Doku spricht teils von „Next.js 14“ – der tatsächliche Stand laut `App/package.json` ist **Next.js 16.1.6** mit **React 19.2.3**.

---

## 3. Voraussetzungen

- **Node.js 20 LTS oder neuer** (Next.js 16 / React 19 setzen ein aktuelles Node voraus; `@types/node` ist auf v20 gepinnt)
- **npm** (mit Node ausgeliefert)
- Ein **Supabase-Projekt** (PostgreSQL + Auth) mit Zugriff auf den SQL-Editor und die API-Keys
- Ein **OpenAI-API-Key**
- **Python 3.9+** (nur für die Content-Import-Scripts) mit `pip`

---

## 4. Setup Schritt für Schritt

### a) Repo klonen und Abhängigkeiten installieren

```bash
git clone https://github.com/svenn8n-a11y/power_sales_tool.git
cd power_sales_tool/Academy/App
npm install
```

### b) `.env.local` anlegen

Lege im Ordner **`App/`** eine Datei `.env.local` an. Diese Datei enthält Secrets und wird **niemals** committet (siehe `.gitignore`). Trage echte Werte ein – die folgenden Platzhalter zeigen nur Format und Herkunft.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<projekt-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
OPENAI_API_KEY=<openai-api-key>
CONTENT_DOCS_DIR=/absoluter/pfad/zur/Content-Quelle
```

| Key | Zweck | Woher |
|-----|-------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Basis-URL des Supabase-Projekts (öffentlich, im Browser sichtbar) | Supabase Dashboard → Project Settings → **API** → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Öffentlicher Anon-Key für Client-Auth (RLS-geschützt) | Supabase Dashboard → Project Settings → **API** → Project API keys → `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-Role-Key mit vollem DB-Zugriff – **nur serverseitig / für Import-Scripts**, niemals an den Client geben | Supabase Dashboard → Project Settings → **API** → Project API keys → `service_role` `secret` |
| `OPENAI_API_KEY` | Zugriff auf die OpenAI-API für KI-Feedback | OpenAI Dashboard → API keys |
| `CONTENT_DOCS_DIR` | Absoluter Pfad zur Markdown-Content-Quelle für den Content-Import (z. B. der Workwear-Ordner) | Lokaler Pfad auf der Maschine, die den Import ausführt |

> Die `_PUBLIC`-Variablen landen bewusst im Client-Bundle (Next.js-Konvention). Der `SUPABASE_SERVICE_ROLE_KEY` und der `OPENAI_API_KEY` dürfen das niemals – sie werden ausschließlich serverseitig bzw. von den Python-Scripts gelesen.

### c) Datenbank aufsetzen

Das DB-Schema (Tabellen, RLS-Policies, RPC-Funktionen, Gamification-Logik) wird über SQL-Migrationen aufgebaut. Führe die Dateien aus **`database/scripts/`** im **Supabase SQL-Editor** in **numerischer Reihenfolge** aus (01 → 24). Lege jede Datei einzeln in den Editor, prüfe das Ergebnis und fahre dann mit der nächsten fort.

> **Browser-Übersetzungsfalle:** Chrome/Edge übersetzen SQL im Supabase-Editor teils automatisch und verfälschen dabei Schlüsselwörter und Bezeichner. Schalte die automatische Übersetzung für die Supabase-Domain ab bzw. wähle „Original anzeigen", sonst schlagen die Migrationen fehl.

**Reihenfolge der Migrationen:**

| Nr. | Datei | Inhalt |
|-----|-------|--------|
| 02 | `02_gamification_context.sql` | Gamification-Grundkontext |
| 03 | `03_helper_schema.sql` | Helper-Schema |
| 04 | `04_level_system.sql` | Level-System |
| 05 | `05_gamification.sql` | Gamification-Tabellen |
| 06 | `06_fix_rls.sql` | RLS-Korrekturen |
| 07 | `07_final_fix.sql` | Nachbesserungen |
| 08 | `08_badges_setup.sql` | Badges |
| 09 | `09_admin_setup.sql` | Admin-Grundsetup |
| 10 | `10_admin_policies.sql` | Admin-Policies |
| 11 | `11_sync_emails.sql` | E-Mail-Sync |
| 12 | `12_admin_policy_fix.sql` | Admin-Policy-Fix |
| 13 | `13_fix_recursion.sql` | RLS-Rekursionsfix |
| 14 | `14_schema_update.sql` | Schema-Update |
| 15 | `15_progress_tracking.sql` | Fortschritts-Tracking |
| 16 | `16_fix_levels.sql` | Level-Korrekturen |
| 17 | `17_gamification.sql` | Gamification-Ergänzungen |
| 18 | `18_data_cleanup.sql` | Daten-Cleanup |
| 19 | `19_fix_progress_rls.sql` | RLS-Fix Fortschritt |
| 20 | `20_spaced_repetition.sql` | Spaced-Repetition-Logik |
| **21** | `21_user_progress_upsert_fix.sql` | **Unique-Constraint auf `user_progress`** – ohne diesen schlagen Upserts fehl |
| **22** | `22_profiles_xp_update.sql` | **UPDATE-Policy auf `profiles` + XP-Logik** – nötig zum Speichern von XP |
| **23** | `23_profiles_practice_points.sql` | **Practice Points (PP) + Runs** |
| **24** | `24_get_user_tracking.sql` | **RPC-Funktion fürs Admin-Tracking** |

> Die Migrationen 01 (Initial-Setup) findet sich ggf. unter `supa_setup.sql` – prüfe den Ordner und führe ein vorhandenes Initial-Script vor 02 aus.
> Die Hilfs-Scripts `deploy_from_staging.sh`, `lock_files.sh`, `unlock_files.sh` sind Workflow-Tooling und für ein Standard-Setup nicht erforderlich.

### d) Content importieren

Der eigentliche Trainings-Content (Lessons, Level-1-Items, 1.500 Einwand-Szenarien) wird per Python-Script in die Supabase-Tabellen geschrieben. Der Content liegt in **`training-lessons/`**.

```bash
# Im Repo-Root (Academy/) – Python-Abhängigkeiten installieren:
pip install supabase python-dotenv

# Level-1-Content (Typ-Erkennung) importieren:
python3 scripts/import_level1.py            # LIVE
python3 scripts/import_level1.py --dry-run  # nur Vorschau

# Level-3-Szenarien (Einwandbehandlung) importieren:
python3 scripts/import_scenarios.py            # LIVE
python3 scripts/import_scenarios.py --dry-run  # nur Vorschau
```

Die Scripts lesen `NEXT_PUBLIC_SUPABASE_URL` und `SUPABASE_SERVICE_ROLE_KEY` automatisch aus `App/.env.local`. Weitere Scripts im Ordner: `backup_lessons.py` (Backup der Lessons), `generate_master_csv.py` / `generate_table.py` (Reporting), `ingest_lessons.py` (Markdown-Ingest).

---

## 5. Lokale Entwicklung

```bash
cd App
npm run dev
```

Die App läuft anschließend unter **http://localhost:3002** (Port fest auf 3002 gesetzt in `package.json`).

Weitere Scripts: `npm run build`, `npm start`, `npm run lint`.

---

## 6. Build & Deployment

### Allgemein

```bash
cd App
npm run build   # Production-Build
npm start       # Production-Server starten
```

### Vercel (empfohlen)

- **Root Directory** im Vercel-Projekt auf **`App/`** setzen (nicht das Repo-Root – die Next.js-App liegt im Unterordner).
- Build-Command und Output bleiben Next.js-Standard (Vercel erkennt Next.js automatisch).
- Alle Environment-Variablen aus Abschnitt 4b als **Production Environment Variables** im Vercel-Projekt hinterlegen:
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`
  - `CONTENT_DOCS_DIR` wird in Production i. d. R. nicht benötigt (Import läuft lokal/einmalig); nur setzen, falls der Server-Import genutzt wird.
- Die Supabase-URL und -Keys verweisen in Production auf das produktive Supabase-Projekt. Die DB-Migrationen (Abschnitt 4c) müssen im produktiven Supabase-Projekt eingespielt sein, bevor die App live geht.

### Anderer Host / eigener Server

Standard-Next.js-Deployment: `npm ci && npm run build`, dann `npm start` hinter einem Reverse Proxy. Node 20+ bereitstellen und dieselben Env-Variablen serverseitig setzen.

---

## 7. Projektstruktur

```
Academy/
├── App/                          # Next.js-App (Deploy-Root)
│   ├── src/
│   │   └── app/                  # App Router
│   │       ├── dashboard/        # Trainings-Dashboard (training, daily, guide, helper)
│   │       ├── admin/            # Admin-Bereich (tracking, users)
│   │       ├── login/            # Login
│   │       ├── onboarding/       # DISG/VARK-Onboarding-Assessment
│   │       ├── auth/             # Auth-Callbacks (callback, signout)
│   │       ├── actions/          # Server Actions
│   │       └── api/              # API-Routen (admin, migrate-levels, debug-check)
│   │   └── components/           # UI-Komponenten
│   ├── package.json
│   └── .env.local                # Secrets (NICHT committen)
├── database/
│   └── scripts/                  # SQL-Migrationen 02..24 (+ supa_setup.sql, Helfer-Scripts)
├── scripts/                      # Python-Import & Reporting (import_level1, import_scenarios, ...)
├── training-lessons/             # Trainings-Content (level_1/ + 10 Einwand-Kategorien als JSON)
└── README.md                     # dieses Dokument
```

- **`App/src/app/`** – Routen nach App-Router-Konvention. Geschützte Bereiche (`dashboard`, `admin`) setzen eine eingeloggte Session voraus.
- **`database/scripts/`** – Single Source of Truth für das DB-Schema.
- **`scripts/`** – Python, schreibt Content über den Service-Role-Key in Supabase.
- **`training-lessons/`** – Quell-JSON für den Content-Import.

---

## 8. Wichtige Features & Konzepte

- **DISG-adaptiv:** Feedback und Inhalte richten sich nach dem DISG-Typ des Nutzers (Dominant, Initiativ, Stetig, Gewissenhaft). Ein „Dominanter" bekommt kurzes, direktes Feedback; ein „Stetiger" ermutigende Anleitung.
- **VARK:** Lernstil (Visual/Auditiv/Read-Write/Kinästhetisch) wird im Onboarding erhoben, didaktisch aber bewusst nur als Akzent eingesetzt – nicht als hartes Verzweigungskriterium.
- **Level-1-Quiz:** Szene → Typ. Der Nutzer ordnet eine dargestellte Gesprächsszene dem korrekten DISG-Typ zu.
- **XP vs. Practice Points:** XP misst echten Fortschritt/Level-Aufstieg. Practice Points belohnen reines Üben – beide werden getrennt geführt (siehe Migration 22/23).
- **Mastery / Bestwert:** Pro Lesson wird der beste erreichte Wert gespeichert (nicht nur der letzte Versuch).
- **Spaced Repetition:** Schwächere Inhalte werden zeitgesteuert zur Wiederholung wieder eingeplant (Migration 20).
- **Admin-Tracking:** Detaillierte Nutzer- und Fortschrittsdaten unter `/admin/tracking` (gespeist von der RPC aus Migration 24).

---

## 9. Admin-Zugang

Der Admin-Bereich liegt unter **`/admin`**. Ein Nutzer erhält Admin-Rechte über eines von beiden:

- **`profiles.role = 'admin'`** für den jeweiligen User (in Supabase setzen), **oder**
- die im Code/Setup hinterlegte **Admin-E-Mail**.

Die zugehörigen Policies kommen aus den Migrationen 09–13. Ohne korrekt eingespielte Admin-Policies bleibt `/admin` gesperrt.

---

## 10. Bekannte Hinweise / Troubleshooting

- **Supabase-Browser-Übersetzung verfälscht SQL:** Automatische Seitenübersetzung im Browser kann SQL im Supabase-Editor unbrauchbar machen. Immer „Original anzeigen" wählen bzw. Übersetzung für die Domain deaktivieren.
- **400 beim Speichern von Fortschritt/XP:** Meist sind die **RLS-Policies und Constraints nicht vollständig eingespielt**. Migrationen 19–23 vollständig und in Reihenfolge ausführen (besonders 21 = Unique-Constraint `user_progress`, 22 = UPDATE-Policy `profiles`).
- **`.env.local` niemals committen:** Die Datei ist über `.gitignore` ausgeschlossen (`.env*`). Secrets gehören nur lokal bzw. in die Env-Verwaltung des Hosts (z. B. Vercel Environment Variables).
- **Import-Scripts schlagen mit „Key fehlt" fehl:** `App/.env.local` muss `NEXT_PUBLIC_SUPABASE_URL` und `SUPABASE_SERVICE_ROLE_KEY` enthalten – die Python-Scripts lesen genau diese Datei.
- **Falscher Port:** Die App läuft im Dev unter **3002**, nicht 3000.
