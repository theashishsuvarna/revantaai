# REVANTA AI

REVANTA AI is a web platform for company lookup, India market-fit analysis, and expansion planning.

## What the product does
- lets a user register and log in
- stores subscription and workspace state
- answers company queries through chat
- verifies public company context where available
- returns actual products or service lines from public references
- ranks feasible Indian cities using the internal business-fit dataset
- runs focused strategy tools for pricing, location, localization, competition, and rollout

## Stack
- Frontend: Next.js 14, Tailwind CSS, Zustand
- Backend: FastAPI, SQLAlchemy, JWT auth
- Database: SQLite by default, with external database support through env configuration
- Intelligence layer: curated company dataset, India macro dataset, India business-fit dataset, and live public company lookup

## Project structure
```text
revantaai/
├── backend/
├── datasets/
├── frontend/
├── sql/
└── README.md
```

## Key datasets
- `datasets/company_search_knowledge.csv`
- `datasets/india_market_macro_reference.csv`
- `datasets/india_business_fit_signals.csv`

## Main frontend routes
- `/`
- `/login`
- `/register`
- `/pricing`
- `/workspace`
- `/profile`
- `/studio/chat`
- `/studio/tools`

## Main backend routes
Base prefix: `/api/v1`
- `POST /auth/signup`
- `POST /auth/login`
- `GET /subscriptions/current`
- `POST /subscriptions/activate`
- `PATCH /subscriptions/auto-debit`
- `GET /intake`
- `POST /intake`
- `PUT /intake`
- `GET /intelligence/macro`
- `POST /intelligence/query`
- `POST /intelligence/tool`

## Local run
### Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:3000`
Backend: `http://127.0.0.1:8000`

## Notes
- company lookup combines curated references with live public lookup
- city recommendations come from `india_business_fit_signals.csv`
- subscription, login, and intake data are stored in the backend database
