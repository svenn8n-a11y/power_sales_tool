-- Distribute lessons into levels based on P-Number (Slug)
-- Assumes slugs are like 'P001_...'

-- Level 1: P001 - P030 (Basis)
UPDATE lessons 
SET level = 1, stage = 'intro'
WHERE slug >= 'P001' AND slug <= 'P030';

-- Level 2: P031 - P060 (Pitch)
UPDATE lessons 
SET level = 2, stage = 'pitch'
WHERE slug >= 'P031' AND slug <= 'P060';

-- Level 3: P061 - P100 (Einwand)
UPDATE lessons 
SET level = 3, stage = 'objection'
WHERE slug >= 'P061' AND slug <= 'P100';

-- Level 4: P101 - P128 (Closing)
UPDATE lessons 
SET level = 4, stage = 'closing'
WHERE slug >= 'P101';
