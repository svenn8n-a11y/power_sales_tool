-- 21_user_progress_upsert_fix.sql
-- Behebt: Upsert auf user_progress (on_conflict user_id, lesson_id) -> 400 Bad Request,
-- weil der passende Unique-Constraint fehlt (Schema-Konflikt: supa_setup.sql legte die
-- Tabelle mit PK=id an, 19_fix_progress_rls.sql lief danach als CREATE-IF-NOT-EXISTS = No-op).
-- Non-destruktiv: ergaenzt fehlende Spalten, entfernt nur echte Duplikate, legt Constraint an.

-- 1. Sicherstellen, dass alle vom Frontend genutzten Spalten existieren
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS lesson_id uuid;
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS completed_types text[] DEFAULT '{}';
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS completed boolean DEFAULT false;
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS score integer DEFAULT 0;
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS last_attempt_at timestamptz DEFAULT now();

-- 2. Etwaige Duplikate auf (user_id, lesson_id) entfernen, damit der Unique-Constraint greifen kann
--    (behaelt pro Paar genau eine Zeile)
DELETE FROM public.user_progress a
USING public.user_progress b
WHERE a.ctid < b.ctid
  AND a.user_id = b.user_id
  AND a.lesson_id IS NOT DISTINCT FROM b.lesson_id;

-- 3. Unique-Constraint fuer den Upsert anlegen (idempotent)
ALTER TABLE public.user_progress DROP CONSTRAINT IF EXISTS user_progress_user_lesson_key;
ALTER TABLE public.user_progress ADD CONSTRAINT user_progress_user_lesson_key UNIQUE (user_id, lesson_id);

-- 4. Kontrolle: zeigt den neuen Constraint
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'public.user_progress'::regclass;
