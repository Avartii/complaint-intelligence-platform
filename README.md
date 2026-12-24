# RESOLVEX: civic complaint triage platform

Citizens report local problems by voice or text. The app works out the department and urgency, spots likely duplicates and shows hotspots on a map for officers.

**Live demo:** https://complaint-intelligence-platform.vercel.app

## Features

| Area | What it does |
|---|---|
| Voice and text intake | Web Speech API input in English, Spanish, Hindi and French |
| Triage | Suggests department, urgency (2 to 5), sentiment and a response deadline |
| Duplicate detection | Groups reports that are similar in wording and close in location |
| Hotspot map | Leaflet map of recurring problem areas |
| Citizen tracker | Follows a ticket from received to resolved |
| Officer dashboard | Ticket table, duplicate clusters and Recharts analytics |
| Accounts | Citizen and officer roles, bcrypt password hashes, 7-day sessions in httpOnly cookies |

## How it works

```mermaid
flowchart LR
    A[Voice or text report] --> B[Triage engine<br/>in the browser]
    B --> C[Department, urgency, deadline]
    B --> D{Similar open ticket?}
    D -->|Yes| E[Suggest a merge]
    D -->|No| F[New ticket]
    G[React app] -->|/api| H[Express API]
    H --> I[(Neon PostgreSQL<br/>users and sessions)]
    H --> J[Nodemailer]
```

### Triage engine

`src/services/aiEngine.ts` is rule-based and explainable. It does not call an LLM.

- **Department:** keyword scoring, where multi-word matches count three times as much
- **Text similarity** = 0.65 × word Jaccard + 0.35 × word-pair Jaccard
- **Location similarity:** haversine distance, scored 1.0 under 250 m, 0.7 under 750 m, 0.3 under 2 km and 0 beyond that
- **Duplicate score** = 0.7 × text + 0.3 × location. Above 0.65 the report is flagged as a likely duplicate.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Leaflet, Recharts, Node.js, Express 5, Neon PostgreSQL, Nodemailer, Vercel.

## Run it locally

```bash
git clone https://github.com/Avartii/complaint-intelligence-platform.git
cd complaint-intelligence-platform
npm install
cp .env.example .env        # then fill in the values
node server/setup-db.js     # creates the tables
npm run dev:full            # site on :5173, API on :3001
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `ADMIN_PANEL_PASSWORD` | Unlocks the admin API. There is no default, so the API stays locked without it |
| `PORT` | API port, 3001 by default |

## Deployment

`vercel.json` deploys the front end only. The Express API needs its own Node host, with `NODE_ENV=production` so that session cookies are HTTPS-only.

## Limits

- Triage uses English keywords, so other languages are matched less reliably.
- Complaints start from sample data. The database stores users and sessions only.
