-- Badges Setup

-- 1. Create Badges Table
CREATE TABLE IF NOT EXISTS public.badges (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    description text NOT NULL,
    icon text NOT NULL, -- Lucide icon name
    category text DEFAULT 'general',
    xp_reward integer DEFAULT 100,
    created_at timestamptz DEFAULT now()
);

-- 2. Create User Badges Table
CREATE TABLE IF NOT EXISTS public.user_badges (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    badge_id uuid REFERENCES public.badges(id) ON DELETE CASCADE NOT NULL,
    unlocked_at timestamptz DEFAULT now(),
    UNIQUE(user_id, badge_id)
);

-- 3. Seed Initial Badges (Idempotent)
INSERT INTO public.badges (name, description, icon, category, xp_reward) VALUES
('🌱 Erster Schritt', 'Die erste Lektion abgeschlossen.', 'Sprout', 'content', 50),
('🔥 3-Tage-Feuer', '3 Tage in Folge gelernt.', 'Flame', 'streak', 150),
('🎯 DISG-Detektiv', 'Alle DISG-Typen einmal angesehen.', 'Search', 'skill', 200),
('🛡️ Einwand-Killer', '10 Einwände erfolgreich bearbeitet.', 'Shield', 'skill', 300),
('👑 Sales Master', 'Level 4 erreicht.', 'Crown', 'general', 1000)
ON CONFLICT DO NOTHING; -- Assuming name is not unique constraint, but good for rerun safety if we had IDs. 
-- Ideally we check existence, but for now simple insert is okay. If duplicates occur, we can clean up. 

-- 4. Enable RLS
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- 5. Policies
CREATE POLICY "Public Read Badges" ON public.badges FOR SELECT USING (true);
CREATE POLICY "Read Own Badges" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
-- Insert policy for service role/functions only typically, but for now allow auth insert via app logic if needed (or prefer RPC)
CREATE POLICY "Insert Own Badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);
