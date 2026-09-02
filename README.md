# 🛡️ RESOLVEX — AI-Powered Civic Complaint Intelligence & Hotspot Command Platform

> An intelligent, real-time civic incident platform that understands, categorizes, prioritizes, detects duplicate complaints, routes to responsible departments, and tracks geospatial problem hotspots.

![RESOLVEX Banner](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80)

---

## 🌟 Key Features

* **🎙️ Multilingual Speech & Voice Intake:** Speak complaints in English, Spanish, Hindi, or French with real-time Web Speech API transcription and AI translation.
* **🧠 Real-Time NLP Triage Engine:** Automatically determines domain department (*Water, Power, Roads, Sanitation, Safety*), urgency level (*1 to 5*), and dynamic SLA deadlines (*4h to 48h*).
* **🧩 Semantic Vector Deduplication:** Uses cosine token similarity and geospatial proximity (<500m) to group duplicate citizen reports into a single **Master Incident Ticket**, preventing wasted crew dispatches.
* **📍 Geospatial Problem Hotspots:** Interactive Leaflet map with CartoDB Dark/Light tiles and risk density radiuses to pinpoint recurring infrastructure failures.
* **🚚 Live 4-Stage Citizen Tracker:** Delivery-style progress stepper (*Received → Dispatched → In Progress → Resolved*) with community upvoting.
* **🏢 Officer Workbench & AI Response Drafter:** Drafts official citizen replies in *Formal*, *Empathetic*, or *Field Technical* tones with 1-click clipboard copy.
* **📊 SLA Velocity & Department Analytics:** Recharts time-series inflow charts, category pie distributions, and department performance leaderboards.
* **🔐 Role-Based Authentication:** Citizen and Officer roles with 1-click test demo personas (*Resident, Water Lead, Power Staff, Safety Commander*).
* **🌓 Seamless Dark / Light Mode:** Fully adaptive UI and map themes.

---

## 🏗️ Tech Stack

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts, Leaflet, Canvas Confetti
* **Backend:** Node.js, Express.js, Nodemailer, Cookie-Parser, CORS
* **Database:** Neon Serverless PostgreSQL
* **Deployment:** Vercel (Frontend & SPA Rewrites)

---

## 🚀 Quick Start (Local Setup)

### 1. Clone the repository
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd complaint-intelligence-platform
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL=postgresql://neondb_owner:your_neon_db_url@host/neondb?sslmode=require
ADMIN_PANEL_PASSWORD=resolvex_admin_2024
PORT=3001
```

### 4. Initialize Database Tables
```bash
node server/setup-db.js
```

### 5. Run the Fullstack App
```bash
npm run dev:full
```
* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:3001`

---

## 🌐 Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
3. Import your GitHub repository.
4. Set the Build Command to `npm run build` and Output Directory to `dist`.
5. Add your Environment Variables (`DATABASE_URL`, `ADMIN_PANEL_PASSWORD`).
6. Click **Deploy**! 🚀

---

## 📄 License
MIT License. Built for smart cities and modern civic infrastructure.
