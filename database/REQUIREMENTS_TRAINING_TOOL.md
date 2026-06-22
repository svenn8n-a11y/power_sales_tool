# 🥋 Requirements & Features: Sales Training Master Class

## 1. Core Philosophy: "Adaptive & Addictive"
The tool must not feel like "work". It must heavily utilize gamification (Dopamine loops) and adapt to the user's brain (VARK-Model).

## 2. Onboarding & Profiling (The "Sorting Hat")
**Feature:** Learning Type Assessment
- **Function:** 10-Question interactive test at first login.
- **Output:** Classification into Visual, Auditory, Read/Write, Kinesthetic (or Hybrid).
- **Adaptation:** The app changes the *format* of the 125 objections based on this result.
    - *Visual:* Shows diagrams/videos of the objection handling.
    - *Auditory:* Plays audio examples (Text-to-Speech).
    - *Kinesthetic:* Forces user to type/speak the answer immediately.

## 3. The "Dojo" (Training Mode) - Features & Levels
**Structure:** 5 Belts (Levels) x 5 Batches = 25 Modules.

*   **Level 1 (White Belt):** Meaning & Identification.
    *   *Task:* Multiple Choice. "What does 'Thinking about it' really mean?"
*   **Level 2 (Yellow Belt):** The Components.
    *   *Task:* Sort the 6 Steps of the framework in correct order (Drag & Drop).
*   **Level 3 (Green Belt):** Speed & Accuracy.
    *   *Task:* Flashcards. See Objection -> Select "Critical Mistake" in <3s.
*   **Level 4 (Blue Belt):** Construction.
    *   *Task:* Build the perfect sentence block by block.
*   **Level 5 (Black Belt):** Simulation.
    *   *Task:* Chat with AI-Buyer. You must type the response. AI rates you.

## 4. Gamification & Psychology
- **Daily Streak:** "Keep the fire burning".
- **XP & Leaderboard:** Company-wide ranking.
- **Badges:** "Objection Slayer", "Privacy Expert", "Early Bird".
- **Lives/Hearts:** 3 errors allowed per session (Duolingo Style).

## 5. Analytics & Dashboard (The "Sensei" View)
- **User View:** "My Progress", "Strongest Objections", "Weakest Objections".
- **Admin/Master View:** "Team Progress", "Who is stuck?", "ROI Monitor".
- **Smart Analysis:** "User X struggles with Price Objections -> Suggest 'Price Negotiator' Module".

## 6. Automation & Integration (n8n Power)
**Workflows:**
1.  **Content Adaptation:** n8n reads `objections.json` -> Calls LLM -> "Rewrite P001 for Visual Learners" -> Saves to DB.
2.  **Target Group Tuning:** n8n Workflow searches Web for "CEO Language" -> Adapts Objection P014 (CFO) to match current market lingo.
3.  **Newsletter/Digest:** n8n sends weekly "Weakness Recap" email to user.

## 7. Architecture & Tech Stack (Web-App)
- **Frontend:** Next.js (React) - Responsive & Fast.
- **Backend/DB:** Supabase (Auth + Postgres + Vectors for AI).
- **Automation:** n8n (Self-hosted or Cloud).
- **AI Engine:** OpenAI API (via n8n) for generating customized drills.

---
*Status: Ready for Architecture Design*
