# Mini Lead Follow-Up Tracker

A lightweight, single-user local CRM application for recording customer leads, managing sales status (`New`, `Contacted`, `Won`, `Lost`), scheduling follow-up dates, and automatically identifying overdue follow-ups.

## Overview & Architecture

- **Frontend (`frontend/`)**: Next.js (App Router), React, TypeScript, and Tailwind CSS
  - `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` — Next.js App Router shell and main tracker page
  - `src/types/lead.ts` — Shared `Lead`, `LeadStatus`, `LeadPayload`, and `LeadStats` types
  - `src/api/leads.ts` — REST API client with structured validation/network error handling
  - `src/utils/date.ts` — Local calendar date (`YYYY-MM-DD`) and overdue derivation helpers
  - `src/components/StatsBar.tsx` — Dashboard counters (`total`, `new`, `contacted`, `won`, `lost`, `overdue`)
  - `src/components/LeadFormModal.tsx` — Add/Edit modal with client + server validation, date clearing, and duplicate-submit protection
  - `src/components/LeadList.tsx` — Responsive lead table with accessible overdue badge
  - `next.config.ts` — Proxies `/api/*` requests to the Django backend (`http://127.0.0.1:8000/api/*/`)
- **Backend (`backend/`)**: Python, Django, Django REST Framework, and PostgreSQL (via Django ORM)
  - `config/` — Django settings (`.env` via `python-dotenv`, PostgreSQL, CORS, DRF) and root URLs
  - `leads/models.py` — `Lead` model with indexed `name`, `status`, `follow_up_date`
  - `leads/serializers.py` — Validation for trimmed non-blank `name` and at least one of `email` or `phone`
  - `leads/views.py` — `GET/POST /api/leads/` (ORM `?search=` & `?status=` combined with `AND`), `GET/PUT/PATCH /api/leads/<id>/`, `GET /api/leads/stats/`
  - `leads/tests.py` — DRF API unit tests

## Prerequisites

- **Python 3.11+** (tested with Python 3.13)
- **PostgreSQL 14+**
- **Node.js 18+ (LTS) and npm**

## Installation & Database Setup

### 1. Database (PostgreSQL)

Create a PostgreSQL database matching `backend/.env` (default `lead_tracker`):

```sql
CREATE DATABASE lead_tracker;
```

### 2. Backend (Django + DRF)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env with your PostgreSQL credentials if different from defaults
python manage.py migrate
```

### 3. Frontend (Next.js + TypeScript + Tailwind CSS)

```powershell
cd frontend
npm install
```

## Running Locally

Start both servers in separate terminals:

**Terminal 1 — Backend API (`http://127.0.0.1:8000`):**
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver 127.0.0.1:8000
```

**Terminal 2 — Frontend Dev Server (`http://localhost:3000`):**
```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000` in your browser. Next.js rewrites `/api/*` requests to `http://127.0.0.1:8000`.

## Running Tests & Production Build

```powershell
cd backend
python manage.py test
```

```powershell
cd frontend
npm run build
```

## Known Limitations

- **Out-of-scope features**: Authentication, multi-user access, lead deletion, notifications, deployment, and external CRM integrations are intentionally excluded per the PRD.
- **Overdue stats timezone**: `GET /api/leads/stats/` uses Django's `timezone.localdate()` on the backend, while the frontend lead list derives the `Overdue` badge using the browser's local calendar date.
