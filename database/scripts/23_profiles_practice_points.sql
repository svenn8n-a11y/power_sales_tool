-- 23_profiles_practice_points.sql
-- Practice Points (PP): separate Uebungs-Waehrung, getrennt von XP (Lernerfolg).
-- XP = Erstabschluss/Mastery (treibt Level). PP = jede Wiederholung (Fleiss).
-- Non-destruktiv: ergaenzt nur eine Spalte.

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pp integer DEFAULT 0;

-- Exakter Wiederholungs-Zaehler pro Lektion (+1 pro abgeschlossenem Durchlauf)
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS runs integer DEFAULT 0;

-- Kontrolle
SELECT id, xp, level, pp FROM public.profiles;
