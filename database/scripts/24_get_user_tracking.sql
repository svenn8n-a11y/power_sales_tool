-- 24_get_user_tracking.sql
-- Admin-Tracking-Uebersicht: aggregierter Lernfortschritt pro User.
-- Problem: user_progress / user_streaks haben nur Owner-Read-RLS-Policies.
--   Ein Admin kann fremde Fortschritte NICHT direkt lesen.
-- Loesung: SECURITY DEFINER Funktion mit Admin-Guard, die aggregiert zurueckgibt.
-- Aufruf aus der App: supabase.rpc('get_user_tracking')

CREATE OR REPLACE FUNCTION public.get_user_tracking()
RETURNS TABLE (
    user_id           uuid,
    email             text,
    level             integer,
    xp                integer,
    pp                integer,
    current_streak    integer,
    lessons_completed bigint,
    lessons_gold      bigint,
    total_runs        bigint,
    total_correct     bigint,
    total_incorrect   bigint,
    accuracy          integer,
    last_activity     timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin boolean;
    v_email    text;
BEGIN
    -- Admin-Guard: Aufrufer muss profiles.role = 'admin' sein ODER die Backdoor-Email haben.
    SELECT (p.role = 'admin') INTO v_is_admin
    FROM public.profiles p
    WHERE p.id = auth.uid();

    SELECT u.email INTO v_email
    FROM auth.users u
    WHERE u.id = auth.uid();

    IF COALESCE(v_is_admin, false) IS NOT TRUE
       AND COALESCE(v_email, '') <> 'sven.n8n@gmail.com' THEN
        RAISE EXCEPTION 'Forbidden: Admins only';
    END IF;

    RETURN QUERY
    SELECT
        pr.id AS user_id,
        pr.email,
        COALESCE(pr.level, 1)            AS level,
        COALESCE(pr.xp, 0)               AS xp,
        COALESCE(pr.pp, 0)               AS pp,
        COALESCE(st.current_streak, 0)   AS current_streak,
        COUNT(up.user_id) FILTER (WHERE up.completed IS TRUE)        AS lessons_completed,
        COUNT(up.user_id) FILTER (WHERE up.mastery_score = 100)      AS lessons_gold,
        COALESCE(SUM(up.runs), 0)             AS total_runs,
        COALESCE(SUM(up.times_correct), 0)    AS total_correct,
        COALESCE(SUM(up.times_incorrect), 0)  AS total_incorrect,
        CASE
            WHEN COALESCE(SUM(up.times_correct), 0) + COALESCE(SUM(up.times_incorrect), 0) = 0 THEN 0
            ELSE ROUND(
                100.0 * COALESCE(SUM(up.times_correct), 0)
                / (COALESCE(SUM(up.times_correct), 0) + COALESCE(SUM(up.times_incorrect), 0))
            )::integer
        END AS accuracy,
        MAX(up.last_attempt_at) AS last_activity
    FROM public.profiles pr
    LEFT JOIN public.user_progress up ON up.user_id = pr.id
    LEFT JOIN public.user_streaks  st ON st.user_id = pr.id
    GROUP BY pr.id, pr.email, pr.level, pr.xp, pr.pp, st.current_streak
    ORDER BY COALESCE(pr.xp, 0) DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_user_tracking() TO authenticated;
