# Airtel SCM - SOW Form with AI Validation

A Statement of Work (SOW) submission form for Airtel SCM buyers with mandatory AI-powered validation using Claude Sonnet 4.5.

## Tech Stack

- **Frontend**: React + Tailwind CSS + Shadcn/UI + Framer Motion
- **Backend**: Python FastAPI (Vercel Serverless Functions)
- **Database**: Supabase (PostgreSQL)
- **AI**: Claude Sonnet 4.5 via Emergent Integrations

## Deploy to Vercel

### 1. Set Up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration:

```sql
-- Copy contents of supabase/migration.sql and run it
```

3. Copy your **Project URL** and **anon/public key** from Settings > API

### 2. Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [vercel.com](https://vercel.com/new)
3. Vercel will auto-detect the CRA framework
4. Add these **Environment Variables** in Vercel:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Your Supabase anon/public key |
| `EMERGENT_LLM_KEY` | Your Emergent universal key |

5. Click **Deploy**

> **Note**: AI validation calls take 15-30 seconds. Vercel Pro plan recommended for 60s function timeout (Free tier: 10s).

### 3. Local Development

```bash
# Install frontend dependencies
yarn install

# Create .env.local for local dev
cp .env.example .env.local
# Fill in your Supabase and Emergent keys

# Start the React dev server
yarn start
```

For the Python API locally, you can use:
```bash
pip install -r requirements.txt
uvicorn api.index:app --reload --port 8001
```

Then set `REACT_APP_API_URL=http://localhost:8001/api` in `.env.local`.

## Project Structure

```
├── api/
│   └── index.py              # FastAPI serverless backend
├── src/
│   ├── App.js                # Routes & layout
│   ├── components/
│   │   ├── SOWForm.jsx       # 7-section SOW form
│   │   ├── AITerminal.jsx    # AI validation terminal panel
│   │   └── ui/               # Shadcn UI components
│   ├── pages/
│   │   ├── SOWFormPage.jsx   # Create SOW page
│   │   ├── DashboardPage.jsx # SOW listings
│   │   └── SOWDetailPage.jsx # SOW detail view
│   └── lib/utils.js
├── supabase/
│   └── migration.sql         # Database schema
├── vercel.json               # Vercel config
├── requirements.txt          # Python dependencies
└── package.json              # Node dependencies
```

## Features

- **7-section SOW form**: Project Details, Vendor Info, Scope, Deliverables, Timeline, Budget, Terms
- **AI Validation Gate**: Claude checks completeness, logical consistency, and business context
- **Submit only after AI passes**: Submit button disabled until validation succeeds
- **Dashboard**: View all submitted SOWs
- **Detail View**: Full SOW data with validation results
