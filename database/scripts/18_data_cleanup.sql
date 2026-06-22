-- 18_data_cleanup.sql
-- Remove junk data and fix level assignments

-- 1. DELETE JUNK (Backups, Batch-Markers)
delete from lessons 
where slug like 'batch%' 
or length(slug) < 5;

-- 2. FIX LEVEL ASSIGNMENTS (Based on P-Number)

-- Level 1: Basics (P001 - P025)
update lessons set level = 1 
where upper(slug) >= 'P001' and upper(slug) <= 'P025_Z';

-- Level 2: Pitch (P026 - P060)
update lessons set level = 2 
where upper(slug) >= 'P026' and upper(slug) <= 'P060_Z';

-- Level 3: Objection (P061 - P100)
update lessons set level = 3 
where upper(slug) >= 'P061' and upper(slug) <= 'P100_Z';

-- Level 4: Closing (P101+)
update lessons set level = 4 
where upper(slug) >= 'P101';
