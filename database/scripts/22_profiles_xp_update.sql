-- 22_profiles_xp_update.sql
-- Ermoeglicht kumulative Gesamt-XP in profiles.xp:
--   (1) RLS-Policy: User darf seine EIGENE profiles-Zeile updaten (fuer XP/Level).
--   (2) Backfill: profiles.xp einmalig auf die Summe der bisherigen user_progress.score setzen,
--       damit bereits erreichte Punkte nicht verloren gehen.
-- Non-destruktiv: aendert nur die xp-Spalte (Backfill) und ergaenzt eine Policy.

-- (1) UPDATE-Policy fuer eigene Zeile (idempotent)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- (2) Backfill: xp = Summe der bisherigen Bestwert-Scores pro User
UPDATE public.profiles p
SET xp = COALESCE((
  SELECT SUM(up.score) FROM public.user_progress up WHERE up.user_id = p.id
), 0),
level = GREATEST(1, FLOOR(COALESCE((
  SELECT SUM(up.score) FROM public.user_progress up WHERE up.user_id = p.id
), 0) / 1000.0)::int + 1);

-- Kontrolle
SELECT id, xp, level FROM public.profiles;
