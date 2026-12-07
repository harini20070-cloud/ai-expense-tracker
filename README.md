# SmartSpend AI — Expense Tracker

A full-stack personal-finance web application for tracking expenses, managing budgets, and understanding spending patterns through dashboards and AI-assisted insights.

## Features

- Account registration and login
- Interactive dashboard and spending summaries
- Expense and budget management
- Reports and visual analytics
- AI assistant and financial insights, with a heuristic fallback when no AI API key is configured
- Optional sample-data seeding

## Technology

- **Frontend:** React, Vite, Tailwind CSS, Recharts
- **Backend:** Node.js, Express
- **Data:** MongoDB with local JSON persistence fallback
- **AI:** Google Gemini API (optional)

## Run locally

Install the root, server, and client dependencies:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

Create the server environment file from the example:

```powershell
Copy-Item server/.env.example server/.env
```

Set a private, random value for `JWT_SECRET` in `server/.env`. Configure `MONGODB_URI` if you use MongoDB. `AI_API_KEY` is optional; leave it empty to use the built-in heuristic insights.

Start the frontend and backend together:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Keep local data private

Do not commit `server/.env` or `server/data/db.json`. They are local files and are excluded by `.gitignore`. Never put live API keys, database credentials, or real user data in the repository.

## Project status

This is a student project developed while learning full-stack application development, data visualization, and AI integration.
