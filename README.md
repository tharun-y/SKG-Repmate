# RepMate — Every Rep Moves You Forward

A mobile-first, zero-login AI fitness, walking, nutrition, and good-habit squad web app built for beginners in a clean **Medical Blue & White** theme.

## Key Features
- **Zero-Friction Start:** Opens in any browser with no login or installation, framed as a mobile app on desktop.
- **Height, Weight & Beginner Onboarding:** Captures height (`cm`), weight (`kg`), and beginner level (`Brand New`, `Returning`, `Lightly Active`) so Groq AI builds a safe, joint-friendly Day 1 routine across **Gym**, **Home/Dorm**, **Walk**, or **Sports**.
- **Adaptive Yesterday → Today Scaling:** Automatically adjusts tomorrow's plan based on today's performance—if a user stops early (**"Can't Continue"**) or rates a session *Too Hard*, the next day scales down (~30% lighter); if *Too Easy*, it progresses gently.
- **Interactive Workout Player:**
  - **Per-exercise countdown timer** with **Pause / Resume**, **Reset**, and a **Web Audio + vibration completion alarm**.
  - Context-aware UI: timed activities (like walking/stretching) run a clean activity timer, while strength exercises show rep/set targets and a **`+ Rep`** counter.
  - **20s Rest Timer** and 1-tap **Story Flex Card** sharing.
- **AI Skip Court ("Not today"):** Users explain why they want to skip—health/recovery and genuine commitments earn a zero-guilt **Rest Pass** + friend **Tag In**, while lazy excuses trigger a playful **2-Minute Micro-Deal**.
- **5L Hydration Tracker & Good-Habit Loops:** Interactive `1L–5L` water bottles, Daily Mystery Rep Drops, Combo Multipliers (`1.5x–2x`), and a live Activity Log.
- **AI Photo/Text Calorie Calculator & Healthy Indian Food Suggestions:** Upload a food photo or type a meal to estimate calories and macros (`Protein / Carbs / Fats`), and get **healthy Indian food suggestions** tailored to your height, weight, logged calories, and completed exercises.
- **Squad & Guide Mode:** Shared Weekly Squad Target, Live Co-Op 10-Rep Sprint, friend nudges/cover passes, visual **"What's This Machine?"** gym guides with real exercise images, interactive setup checklists, and a **4-4 Calm Breathing Pacer**.

## Tech Stack
- **Next.js (App Router) + TypeScript + Tailwind CSS**
- **Groq API** via `/api/ai` serverless route:
  - `openai/gpt-oss-20b` for adaptive workout plans, AI Skip Court, quotes, machine guides, and Indian food suggestions.
  - `qwen/qwen3.8-27b` for vision-based food photo calorie & macro estimation.
- **Persistence:** Browser `localStorage` (no passwords or API keys in client code).

## Run Locally
```bash
npm install
```
Copy `.env.example` to `.env.local` and set your `GROQ_API_KEY`:
```bash
npm run dev
```
Then open `http://localhost:3000`.
