-- 20_spaced_repetition.sql
-- Schema for Flashcards and Spaced Repetition

CREATE TABLE IF NOT EXISTS user_flashcards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE NOT NULL,
    
    -- Content
    front TEXT NOT NULL, -- The Question / Prompt
    back TEXT NOT NULL, -- The Answer
    category TEXT, -- e.g. 'D', 'I', 'S', 'G' or 'Objection'
    
    -- SM-2 Algorithm State
    next_review_at TIMESTAMPTZ DEFAULT NOW(),
    interval INT DEFAULT 0, -- Days until next review
    repetitions INT DEFAULT 0, -- Consecutive successful recalls
    easiness_factor FLOAT DEFAULT 2.5, -- Standard SM-2 start value
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_reviewed_at TIMESTAMPTZ
);

-- RLS
ALTER TABLE user_flashcards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own flashcards" ON user_flashcards
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own flashcards" ON user_flashcards
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own flashcards" ON user_flashcards
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own flashcards" ON user_flashcards
    FOR DELETE USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_flashcards_user_next_review ON user_flashcards(user_id, next_review_at);
