# 🤖 n8n Workflow Design: The Content Engine

Our app relies on n8n to be the "Brain" that generates infinite training content.

## Workflow 1: "The Transformer" (Static -> Adaptive)
**Trigger:** Admin uploads new Objection or clicks "Regenerate".
**Steps:**
1.  **Read:** Fetch objection text (P001) from Supabase.
2.  **Split:** Create 4 parallel branches (V, A, R, K).
3.  **AI Processing (OpenAI GPT-4o):**
    - *Branch V:* "Describe a flowchart for this objection handling..."
    - *Branch A:* "Write a dialogue script for two actors..."
    - *Branch K:* "Create a roleplay scenario where the user must act..."
4.  **Write:** Save results to `adaptive_content` table in Supabase.

## Workflow 2: "The Daily Sensei" (Personalized Drills)
**Trigger:** Every morning at 6:00 AM (Cron).
**Steps:**
1.  **Fetch Users:** Get active users.
2.  **Analyze Weakness:** Query `user_progress` for lowest scores.
3.  **Generate Drill:**
    - If user is "Visual" & weak at "Price": Generate a Price-Chart Quiz.
    - If user is "Kinesthetic" & weak at "Price": Generate a negotiation simulation.
4.  **Notify:** Send Push Notification / Email "Your Dojo is ready".

## Workflow 3: "The Gamifier" (Engagement)
**Trigger:** Webhook from App (User completes level).
**Steps:**
1.  **Calculate:** Check total XP and Streaks.
2.  **Badge Check:** "Did user hit 100 drills?" -> Grant "Centurion" Badge.
3.  **Leaderboard Update:** Recalculate rankings.
