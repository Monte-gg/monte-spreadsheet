# SheetTrack

Multi-user Excel practice and automated `.xlsx` grading platform built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, **SheetJS (`xlsx`)**, and **Supabase**.

## Features
- **Dynamic Randomized `.xlsx` Task Generator** across 5 templates (Beginner, Intermediate, and Pro tiers) with pre-filled Row 2 / Column B worked examples and an `Instructions` tab.
- **Instant In-Browser Auto-Grader** using SheetJS (`cellFormula: true`) to verify live formulas (`cell.f`), required functions, zero Excel formula errors (`#REF!`, `#NAME?`, `#VALUE!`, `#DIV/0!`, `#N/A`), and exact cached values.
- **Auto-Tick & Endless Practice**: Scoring **80%+** with zero errors automatically marks the task **Done ✓**, increments `Done: X Tasks`, updates the shared **Friends Leaderboard**, and generates a fresh randomized task of the same tier.
- **Supabase Sync + Local Demo Fallback**: Works immediately in Local Demo Mode if `.env` keys are not set; add your Supabase project URL & anon key to share one live leaderboard across laptops.

## Quick Start (Local)
```bash
npm install
npm run dev
```

## Connect Supabase (Multi-User Live Leaderboard)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env` and fill in your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Restart `npm run dev`.

## Verify Auto-Grader & Production Build
```bash
npm run verify:grader
npm run build
```

## Deploy to GitHub Pages
This repo includes `.github/workflows/deploy.yml` and `base: './'` in `vite.config.js`:
1. Push the project to a GitHub repository on the `main` branch.
2. In GitHub: **Settings → Secrets and variables → Actions**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. In GitHub: **Settings → Pages → Source**, select **GitHub Actions**.
4. Every push to `main` builds and deploys automatically.
