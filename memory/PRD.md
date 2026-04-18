# Airtel SCM - SOW Form with AI Validation

## Problem Statement
Create a SOW (Statement of Work) form for users to submit to buyers at Airtel SCM, with mandatory AI check to ensure necessary fields are complete and make sense before submission.

## Architecture
- **Frontend**: React + Tailwind + Shadcn UI + Framer Motion + Phosphor Icons
- **Backend (Emergent)**: FastAPI + MongoDB + emergentintegrations (Claude Sonnet 4.5)
- **Backend (Vercel)**: FastAPI serverless function + Supabase (PostgreSQL)
- **AI**: Claude Sonnet 4.5 via Emergent Universal Key

## What's Been Implemented (2026-04-17)
- [x] Full SOW form with 7 sections and dynamic deliverables
- [x] AI validation via Claude Sonnet 4.5 (real, not mocked)
- [x] Split-screen layout: form left, AI terminal right
- [x] Submit button only enabled after AI validation passes
- [x] Dashboard listing all submitted SOWs
- [x] SOW detail page with validation results
- [x] All backend APIs: validate, submit, list, detail
- [x] Vercel-deployable repo at /app/vercel-deploy/ with:
  - Serverless Python backend (api/index.py)
  - Supabase database (migration.sql provided)
  - vercel.json, README with deployment instructions
  - CRA build compiles successfully

## Vercel Deployment Instructions
1. Create Supabase project, run supabase/migration.sql
2. Push vercel-deploy/ to GitHub
3. Import in Vercel, add env vars: SUPABASE_URL, SUPABASE_KEY, EMERGENT_LLM_KEY
4. Deploy

## Prioritized Backlog
### P1
- Authentication (JWT-based for Airtel staff)
- PDF export of SOW
- SOW status workflow (draft, submitted, approved, rejected)

### P2
- Email notifications on submission
- SOW revision history
- Search & filter on dashboard
