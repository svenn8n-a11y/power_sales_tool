-- Gamification Tables

-- 1. Badges Definition
CREATE TABLE IF NOT EXISTS public.badges (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    description text NOT NULL,
    icon text NOT NULL, -- Lucide icon name or emoji
    category text DEFAULT 'general', -- 'streak', 'content', 'skill'
    xp_reward integer DEFAULT 100,
    created_at timestamptz DEFAULT now()
);

-- 2. User Badges (Unlocked)
CREATE TABLE IF NOT EXISTS public.user_badges (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    badge_id uuid REFERENCES public.badges(id) ON DELETE CASCADE NOT NULL,
    unlocked_at timestamptz DEFAULT now(),
    UNIQUE(user_id, badge_id)
);

-- 3. Extend User Progress for Streaks
ALTER TABLE public.user_level_progress 
ADD COLUMN IF NOT EXISTS current_streak integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS max_streak integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_activity_date date DEFAULT CURRENT_DATE;

-- 4. Seed Initial Badges
INSERT INTO public.badges (name, description, icon, category, xp_reward) VALUES
('🌱 Erster Schritt', 'Die erste Lektion abgeschlossen.', 'Sprout', 'content', 50),
('🔥 3-Tage-Feuer', '3 Tage in Folge gelernt.', 'Flame', 'streak', 150),
('🎯 DISG-Detektiv', 'Alle DISG-Typen einmal angesehen.', 'Search', 'skill', 200),
('🛡️ Einwand-Killer', '10 Einwände erfolgreich bearbeitet.', 'Shield', 'skill', 300),
('👑 Sales Master', 'Level 4 erreicht.', 'Crown', 'general', 1000)
ON CONFLICT DO NOTHING;

-- RLS
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view badges" ON public.badges FOR SELECT USING (true);
CREATE POLICY "Users can view own badges" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
-- Trigger logic for unlocking badges would typically be in Edge Functions or App Logic
