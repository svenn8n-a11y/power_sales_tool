# 🔬 Research & Architecture: Sales Mastery Platform

Based on intensive research into best-in-class sales training and real-time assistance tools.

## 1. Core Concept: "The Dual-Engine Architecture"

We are building a single Web Application (Next.js) with two distinct engines:

| Engine | Purpose | Key Tech |
| :--- | :--- | :--- |
| **🚀 LIVE ASSIST (Co-Pilot)** | Real-time support during calls. | Speech-to-Text (ASR), NLP Keyword Spotting, WebSocket |
| **🥋 DOJO (Training)** | Adaptive learning & gamification. | Spaced Repetition Algorithms, LLM-Simulations, Gamification Engine |

---

## 2. Feature Specification

### A. The "Learning Identity" (Onboarding)
Before training starts, the user takes a **VARK Assessment** (Visual, Auditory, Reading, Kinesthetic).
- *Result:* The app adapts content (e.g., showing Videos for 'V', Text for 'R', Interactive Sims for 'K').

### B. Gamified Training ("The Dojo")
*   **XP & Levels:** Users earn XP for daily drills. Levels: *Rookie -> Closer -> Rainmaker -> Legend*.
*   **Streaks:** Daily activity multipliers (Duolingo style).
*   **Adaptive Drills:**
    *   *Flashcards:* Speed-Training for Objection -> Response.
    *   *Micro-Sims:* 2-minute chat scenarios with an AI Buyer.
    *   *Spaced Repetition:* The system brings back weak objections just before you forget them.
*   **Analytics:** "Weakness Heatmap" (e.g., "You are great at 'Price' but weak at 'Trust'").

### C. Live Assist ("The Co-Pilot")
*   **Mode 1: Manual (MVP):** Super-fast "Spotlight Search" (Cmd+K) to find objections in <1s.
*   **Mode 2: Active Listening (Advanced):** Uses Browser Microphone API to listen.
    *   *Trigger:* Customer says "zu teuer".
    *   *Action:* App flashes the "Price Breaker" card instantly.

---

## 3. Recommended Tech Stack

| Layer | Technology | Reason |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (React)** | Fast, SEO-friendly, PWA-capable (installable on Desktop/Mobile). |
| **UI Library** | **Tailwind CSS + ShadcnUI** | Premium look, fast development. |
| **Backend** | **Supabase (BaaS)** | Database (PostrgeSQL), Auth, Realtime all-in-one. |
| **AI Logic** | **Vercel AI SDK** | Easy integration of LLMs for simulations. |
| **State** | **Zustand** | Lightweight state management for gamification data. |

## 4. Implementation Volumes

Phase 1 (MVP) will focus on **Manual Live Assist** and **Basic Drills**.
Phase 2 adds **Gamification & Auth**.
Phase 3 adds **Active Listening (ASR)**.
