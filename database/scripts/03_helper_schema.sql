-- Helper \u0026 Notebook Schema

-- 1. User Notes (Notebook)
CREATE TABLE IF NOT EXISTS public.user_notes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text,
    content text,
    category text DEFAULT 'General',
    tags text[],
    created_at timestamptz DEFAULT now()
);

-- 2. Daily AI Usage Tracking
CREATE TABLE IF NOT EXISTS public.daily_ai_usage (
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    usage_date date DEFAULT CURRENT_DATE,
    count integer DEFAULT 0,
    PRIMARY KEY (user_id, usage_date)
);

-- RLS Policies
ALTER TABLE public.user_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_ai_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes" ON public.user_notes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes" ON public.user_notes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes" ON public.user_notes
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes" ON public.user_notes
    FOR DELETE USING (auth.uid() = user_id);

-- Usage policy (Read only for users, increment via Server Action/Service Role)
CREATE POLICY "Users can view own usage" ON public.daily_ai_usage
    FOR SELECT USING (auth.uid() = user_id);
