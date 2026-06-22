# 🗄️ Datenbank-Schema: Sales Training App (Supabase)

Dieses Schema bildet alle 11 Anforderungen des Users in Tabellen ab.

## 📋 Anforderungen vs. Daten-Struktur (Coverage Check)

| Anforderung | Umsetzung im Schema |
| :--- | :--- |
| **Kategorien** | `objections_master.category` |
| **Levels** | `profiles.current_level`, `assessments.level_required` |
| **Gamification** | `profiles.xp_total`, `profiles.streak_current`, `user_badges` |
| **Monitoring/Analyse** | `weakness_reports`, `user_progress` |
| **n8n: Zielgruppen-Anpassung** | `profiles.target_industry` (Input) -> `adaptive_content` (Output) |
| **n8n: Lerntyp-Anpassung** | `profiles.vark_primary` (Input) -> `adaptive_content` (Output) |
| **Dashboard** | Aggregierte Daten aus `user_progress` & `activity_log` |
| **Server/Anmeldung** | Supabase Auth (`profiles` Tabelle) |
| **Masterbereich (Admin)** | `profiles.role = 'admin'` (Zugriffsrechte) |
| **Tests nach Level** | `assessments` & `user_assessments` |
| **Wiederholung** | `user_progress.next_review_at` (Spaced Repetition) |

---

## 🏗️ SQL Definition (Copy & Paste für Supabase)

### 1. Benutzer & Rollen
```sql
-- Erweitert die Standard Auth User Tabelle
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  username text unique,
  role varchar(20) default 'user', -- 'admin' für Master/Trainer
  avatar_url text,
  
  -- Gamification Stats
  xp_total int default 0,
  current_level int default 1, -- 1=White Belt ... 5=Black Belt
  streak_current int default 0,
  last_active_at timestamptz,
  
  -- Profiling (Für n8n Anpassung)
  vark_primary varchar(20), -- 'Visual', 'Auditory', 'Read', 'Kinesthetic'
  target_industry varchar(100), -- z.B. 'SaaS', 'Handwerk', 'Consulting'
  
  created_at timestamptz default now()
);
```

### 2. Content & Variationen (Das Herzstück)
```sql
create table public.objections_master (
  id varchar(10) primary key, -- P001, P002
  title text not null,
  category varchar(50),
  difficulty_level int default 1,
  base_content jsonb -- Original Markdown
);

create table public.adaptive_content (
  id uuid primary key default uuid_generate_v4(),
  objection_id varchar(10) references public.objections_master(id),
  
  -- Die Variationen (Erzeugt durch n8n/KI)
  learning_style varchar(20), -- Passt zum Profil
  industry_context varchar(100), -- Passt zur Branche
  content_type varchar(20), 
  
  payload text, -- Der tatsächliche Text/Skript
  media_url text, -- Link zu Bild/Audio
  
  created_at timestamptz default now()
);
```

### 3. Training & Algorithmus
```sql
create table public.user_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  objection_id varchar(10) references public.objections_master(id),
  
  -- Spaced Repetition (Das "Gedächtnis")
  mastery_score int default 0, -- 0-100%
  last_review_at timestamptz,
  next_review_at timestamptz, -- Wann wiederholen?
  
  times_correct int default 0,
  times_incorrect int default 0
);
```

### 4. Tests & Zertifizierung
```sql
create table public.assessments (
  id uuid primary key default uuid_generate_v4(),
  level_required int, -- Welches Level wird geprüft?
  questions jsonb, -- Fragenkatalog (von n8n generiert)
  passing_score int default 80
);

create table public.user_assessments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  assessment_id uuid references public.assessments(id),
  score int,
  passed boolean default false,
  completed_at timestamptz default now()
);
```

### 5. Gamification & Analyse
```sql
create table public.badges (
  id varchar(50) primary key, -- 'streak_master'
  name text,
  description text,
  icon_url text,
  xp_reward int
);

create table public.user_badges (
  user_id uuid references public.profiles(id),
  badge_id varchar(50) references public.badges(id),
  awarded_at timestamptz default now(),
  primary key (user_id, badge_id)
);

create table public.weakness_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  generated_at timestamptz default now(),
  analysis_json jsonb -- { "strong": ["Preis"], "weak": ["Vertrauen"] }
);
```
