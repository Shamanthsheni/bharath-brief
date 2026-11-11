# Bharat Brief — India's Open Problem Intelligence Platform

> Real grassroots problems from India. Sourced daily from news, government data, and communities.
> Converted into actionable startup briefs with market sizing and validation steps.

**Live:** [bharatbrief.vercel.app](https://bharatbrief.vercel.app)
**Cost:** ₹0/month (all free tiers)

---

## What is Bharat Brief?

An AI-powered platform that discovers real problems from 100% free, no-approval-needed sources and converts them into structured, actionable startup problem briefs.

**Daily target:** 100 signals → 20 filtered → 5 published briefs

## Tech Stack

| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | Next.js 14 (App Router) + TypeScript | Free |
| Styling | Tailwind CSS 4 | Free |
| Database | Supabase (Postgres + pgvector) | Free tier |
| AI | Google Gemini Flash API | Free (1500 req/day) |
| Pipeline | Python 3.11 | Free |
| CI/CD | GitHub Actions (daily cron) | Free (2000 min/mo) |
| Hosting | Vercel | Free tier |
| Email | Resend | Free (3000/mo) |

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/your-repo/bharat-brief.git
cd bharat-brief
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
# Fill in your Supabase and Gemini API keys
```

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | [supabase.com](https://supabase.com) → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same as above |
| `SUPABASE_SERVICE_KEY` | Supabase → Settings → API → service_role key |
| `GEMINI_API_KEY` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `ADMIN_PASSWORD` | Choose any password |
| `RESEND_API_KEY` | [resend.com](https://resend.com) (optional) |

### 3. Set up the database

Run the SQL in `supabase/schema.sql` in your Supabase SQL Editor.

### 4. Run the development server

```bash
npm run dev
# Open http://localhost:3000
```

### 5. Seed sample data (optional)

```bash
node supabase/seed.mjs
```

## Project Structure

```
bharat-brief/
├── src/
│   ├── app/
│   │   ├── layout.tsx              ← Root layout with Nav + Footer
│   │   ├── page.tsx                ← Homepage: hero + featured + sectors
│   │   ├── globals.css             ← Design system CSS variables
│   │   ├── sitemap.ts              ← Dynamic sitemap
│   │   ├── robots.ts               ← SEO robots config
│   │   ├── briefs/
│   │   │   ├── page.tsx            ← Brief feed with filters + grid
│   │   │   └── [slug]/page.tsx     ← Brief detail: 6 content sections
│   │   ├── admin/page.tsx          ← Review dashboard
│   │   └── api/
│   │       ├── briefs/             ← Internal API
│   │       ├── v1/                 ← Public API (key auth)
│   │       └── admin/              ← Admin endpoints
│   ├── components/
│   │   ├── ui/                     ← Badge, Button, SearchBar, etc.
│   │   ├── BriefCard.tsx           ← Magazine-style card
│   │   ├── FilterBar.tsx           ← Sidebar filters
│   │   ├── HeroSection.tsx         ← Homepage hero
│   │   └── ...
│   └── lib/
│       ├── supabase.ts             ← Client + admin instances
│       ├── types.ts                ← TypeScript types
│       ├── utils.ts                ← Utilities + sector config
│       └── api-auth.ts             ← API key middleware
│
├── pipeline/                       ← Python AI pipeline
│   ├── main.py                     ← Orchestrator
│   ├── sources/                    ← 5 free data scrapers
│   ├── processor/                  ← Gemini filter + brief generator
│   ├── uploader.py                 ← Supabase upload
│   └── requirements.txt
│
└── .github/workflows/
    └── daily-pipeline.yml          ← 5am IST daily cron
```

## Running the Pipeline Locally

```bash
cd pipeline
pip install -r requirements.txt
cp .env.example .env  # Fill in keys
python main.py
```

## API Documentation

**Base URL:** `https://bharatbrief.vercel.app/api/v1`

**Auth:** Include `X-API-Key: bb_your_key_here` header.

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/briefs` | List briefs (filterable) |
| `GET` | `/api/v1/briefs/:slug` | Single brief detail |
| `GET` | `/api/v1/briefs/stats` | Aggregate stats |
| `POST` | `/api/v1/keys` | Request API key |

### Query Parameters

| Param | Type | Description |
|-------|------|-------------|
| `sector` | string | Filter by sector (comma-separated) |
| `state` | string | Filter by Indian state |
| `q` | string | Full-text search |
| `urgency_min` | int | Minimum urgency score (1-10) |
| `sort` | string | `latest`, `urgent`, or `tam` |
| `page` | int | Page number (default: 1) |
| `limit` | int | Results per page (default: 12, max: 50) |

### Rate Limits

| Tier | Requests/day |
|------|-------------|
| Free | 100 |
| Institution | 1,000 |
| Enterprise | Unlimited |

## GitHub Actions Setup

Add these secrets in your GitHub repo → Settings → Secrets:

- `GEMINI_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `TELEGRAM_BOT_TOKEN` (optional)
- `TELEGRAM_CHAT_ID` (optional)

The pipeline runs automatically at 5:00 AM IST daily, or trigger manually from the Actions tab.

## Data Sources (All Free, No Approval)

| Source | Signals/day | Quality |
|--------|-------------|---------|
| Google News RSS | 50-80 | ⭐⭐⭐⭐⭐ |
| GDELT Project | 100+ | ⭐⭐⭐⭐⭐ |
| Reddit Public JSON | 20-40 | ⭐⭐⭐⭐ |
| PIB / Govt RSS | 10-15 | ⭐⭐⭐⭐⭐ |
| IndiaSpend / Wire / Gaon Connection | 20-35 | ⭐⭐⭐⭐⭐ |

## Sectors

🏥 Health · 🌾 Agri · 💰 Finance · 🎓 Education · 🏗️ Infra · 🏭 MSME · 🌿 Climate · 👩 Women · 🚌 Transport · 💧 Water

## License

MIT

---

*Built with ♥ for India*

##
