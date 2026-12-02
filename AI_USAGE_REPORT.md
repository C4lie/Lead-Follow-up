# AI Usage Report

## 1. Workflow Overview

This project split AI assistance across two tools by responsibility:

- **ChatGPT (Documentation & Planning)**: Used to author and refine the four markdown specification files in `docs/` (`Mini_Lead_Follow_Up_Tracker_PRD.md`, `Backend.md`, `Frontend.md`, and `Phases.md`), defining scope, data contracts, REST endpoints, overdue business rules, acceptance tests (`AT-01`–`AT-16`), and the phased execution plan.
- **Antigravity (Implementation, Integration & Review)**: Used to read the `docs/` specifications, implement the Django REST Framework + PostgreSQL backend (`backend/`) and Next.js + React + TypeScript + Tailwind CSS frontend (`frontend/`), write `README.md`, audit the codebase, and update this report.

---

## 2. AI Tool, Model, Token & Quota Usage

| Tool | Model | Role / Scope | Input tokens | Output tokens | Total tokens | Quota usage (before / after) | Evidence |
|---|---|---|---|---|---|---|---|
| ChatGPT | Unavailable in workspace *(fill exact ChatGPT model version if known, e.g., GPT-4o)* | Documentation (`docs/Mini_Lead_Follow_Up_Tracker_PRD.md`, `docs/Backend.md`, `docs/Frontend.md`, `docs/Phases.md`) | Unavailable | Unavailable | Unavailable | Unavailable | `docs/*.md` files in repository *(attach ChatGPT export/screenshot if available)* |
| Antigravity (Implementation session) | `Gemini 4 Hydrogen (Medium)` *(as recorded during initial implementation)* | Backend (`backend/`), Frontend (`frontend/`), and `README.md` | Unavailable | Unavailable | Unavailable | Unavailable | Source files in `backend/`, `frontend/`, `README.md` |
| Antigravity (Audit & report update) | Unavailable *(not exposed by runtime)* | Codebase audit against `docs/`, correcting stale report details, and writing `AI_USAGE_REPORT.md` | Unavailable | Unavailable | Unavailable | Unavailable | Updated `AI_USAGE_REPORT.md` verified against `backend/` and `frontend/` |

> **Truthfulness Note**: Token counts and quota before/after figures are marked **Unavailable** because neither the external ChatGPT session logs nor the Antigravity runtime environment expose per-turn input/output token counters or account quota percentages inside the workspace. Per `docs/Mini_Lead_Follow_Up_Tracker_PRD.md` (§14) and `docs/Phases.md`, missing figures are never estimated or derived from quota percentages.

---

## 3. Prompts Used to Understand the Codebase & Project

### 3.1 Documentation Prompt Pattern (ChatGPT)
Used to convert assignment requirements into structured, implementation-ready markdown specifications without scope creep:

```text
Turn the Mini Lead Follow-Up Tracker assignment requirements into clear markdown
documentation split into four files:
1. Mini_Lead_Follow_Up_Tracker_PRD.md — problem statement, P0 scope, data rules,
   FR-01 to FR-12, overdue business rules, AT-01 to AT-16, live demo, and AI report template.
2. Backend.md — Django + DRF + PostgreSQL schema, validation rules, REST endpoints,
   and server-side overdue stats logic.
3. Frontend.md — React + TypeScript + Tailwind CSS UI requirements, form validation,
   search + status filter contract, and local-calendar overdue rules.
4. Phases.md — sequential Phase 0–7 execution roadmap with exit gates and an AI starter prompt.
Explicitly mark out-of-scope features (auth, deletion, notifications, deployment) so
implementation stays within the 2-hour MVP boundary.
```

### 3.2 Codebase & Project Comprehension Prompt (Antigravity — Implementation)
Grounded in `docs/Phases.md` (§5) to ensure Antigravity understood the full project architecture, API contract, and constraints before writing code:

```text
Read all four documentation files in docs/ before writing code:
- docs/Mini_Lead_Follow_Up_Tracker_PRD.md (primary authority for scope & AT-01–AT-16)
- docs/Backend.md (Django + DRF + PostgreSQL contract)
- docs/Frontend.md (React + TypeScript + Tailwind CSS UI & local-date overdue contract)
- docs/Phases.md (sequential Phase 0–7 execution order)

Before editing:
1. Inspect existing files in backend/ and frontend/ to preserve working config and
   align shared contracts (id, name, email, phone, status, follow_up_date).
2. Confirm the full-stack architecture (Django DRF + PostgreSQL on 127.0.0.1:8000,
   Next.js App Router + TypeScript + Tailwind CSS on localhost:3000 with /api rewrite).
3. Implement phase by phase without adding out-of-scope features (no auth, lead
   deletion, notifications, or external CRM integrations).
4. Run targeted checks at each gate and report only directly observed results.
```

### 3.3 Targeted Codebase Audit Prompt (Antigravity — Documentation Alignment)
Used to cross-check the actual codebase against documentation and eliminate stale claims:

```text
Inspect the actual files in docs/, backend/, frontend/, README.md, and AI_USAGE_REPORT.md.
Verify exact framework versions, entry points, API routes, validation logic, and test
coverage directly from source files. Update AI_USAGE_REPORT.md so it accurately reflects
ChatGPT for markdown documentation and Antigravity for implementation, includes
codebase-understanding prompts, records exact evidence, marks unavailable token/quota
metrics honestly, and lists all manual review findings and corrections.
```

---

## 4. What AI Generated

- **Documentation (`docs/` — ChatGPT)**:
  - `docs/Mini_Lead_Follow_Up_Tracker_PRD.md` — Product requirements, data rules, `FR-01`–`FR-12`, `AT-01`–`AT-16`, live demo steps, and AI report template.
  - `docs/Backend.md` — `Lead` model schema, validation, and `/api/leads/` + `/api/leads/stats/` endpoint contract.
  - `docs/Frontend.md` — UI layout, form validation, search/filter behaviour, and local-calendar overdue rules.
  - `docs/Phases.md` — Phased execution guide, exit gates, and starter prompt.
- **Backend (`backend/` — Antigravity)**:
  - `backend/manage.py`, `backend/requirements.txt`, `backend/.env.example`.
  - `backend/config/settings.py` (`.env` loading via `python-dotenv`, PostgreSQL configuration with optional `DB_ENGINE=sqlite` branch, `corsheaders`, `rest_framework`), `backend/config/urls.py`, `backend/config/wsgi.py`.
  - `backend/leads/models.py` (`Lead` model with indexed `name`, `status`, `follow_up_date`, and `CharField` `phone` to preserve leading zeros).
  - `backend/leads/serializers.py` (`LeadSerializer` trimming `name`, converting blank `email`/`phone` strings to `None`, and requiring at least one contact method).
  - `backend/leads/views.py` (`LeadListCreateView` combining `?search=` and `?status=` with `AND`, `LeadDetailView` for `GET`/`PUT`/`PATCH`, and `LeadStatsView` computing `total`, `new`, `contacted`, `won`, `lost`, and `overdue` via Django ORM aggregation).
  - `backend/leads/urls.py`, `backend/leads/admin.py`, `backend/leads/migrations/0001_initial.py`, and `backend/leads/tests.py`.
- **Frontend (`frontend/` — Antigravity)**:
  - Next.js 15 App Router + React 19 + TypeScript + Tailwind CSS v4 project (`frontend/package.json`, `frontend/next.config.ts`, `frontend/tsconfig.json`, `frontend/postcss.config.mjs`).
  - `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css`, `frontend/src/app/page.tsx` (main dashboard, search/status filters, midnight refresh timer, add/edit modal coordination).
  - `frontend/src/types/lead.ts` (`LEAD_STATUSES`, `Lead`, `LeadPayload`, `LeadStats`).
  - `frontend/src/api/leads.ts` (`fetchLeads`, `fetchLeadStats`, `createLead`, `updateLead`, `ApiError` structured field error parser).
  - `frontend/src/utils/date.ts` (`getLocalTodayYYYYMMDD`, `isLeadOverdue`, `msUntilLocalMidnight` using local calendar year/month/day without UTC conversion).
  - `frontend/src/components/StatsBar.tsx`, `frontend/src/components/LeadFormModal.tsx`, `frontend/src/components/LeadList.tsx` (accessible `! Overdue` badge, not color alone).
- **Root Documentation (Antigravity)**:
  - `README.md` and `AI_USAGE_REPORT.md`.

---

## 5. Evidence

- **Specification evidence**: `docs/Mini_Lead_Follow_Up_Tracker_PRD.md`, `docs/Backend.md`, `docs/Frontend.md`, `docs/Phases.md`.
- **Implementation evidence**: `backend/config/`, `backend/leads/`, `frontend/src/`, `frontend/next.config.ts`, `frontend/package.json`, and `README.md`.
- **Optional external attachments (recommended before final submission)**:
  - ChatGPT conversation export or screenshot showing the exact ChatGPT model used for `docs/*.md`.
  - Antigravity IDE quota/usage screenshot (if displayed in the client UI).
  - Local live-demo browser screenshot (`http://localhost:3000`).

---

## 6. Manual Review, Testing & Corrections

1. **Corrected Stale Frontend & Tooling Info in `AI_USAGE_REPORT.md`**:
   - **Issue found**: The previous `AI_USAGE_REPORT.md` still described a Vite setup (`vite.config.ts`, `src/App.tsx`, `http://localhost:5173/`) and omitted ChatGPT's role in generating `docs/*.md`.
   - **Correction made**: Verified `frontend/package.json` (`"next": "^15.1.6"`), `frontend/next.config.ts` (`/api/:path*` rewrite to `http://127.0.0.1:8000/api/:path*/`), `frontend/src/app/page.tsx`, and `README.md` (`http://localhost:3000`), and updated `AI_USAGE_REPORT.md` to match the actual Next.js codebase and ChatGPT/Antigravity workflow.
2. **Backend Code & Configuration Review**:
   - Fixed an earlier test-client call typo in `backend/leads/tests.py` (`self.post` -> `self.client.post`) and ensured tests cover blank name, missing contact, leading-zero phone preservation, combined search + status (`AND`), `PUT`/`PATCH`/`404`, and `stats` overdue counts (4 `APITestCase` methods).
   - Verified `backend/.env` sets `DB_ENGINE=postgresql` (`lead_tracker` on `localhost:5432`) in accordance with the PRD's PostgreSQL requirement; noted that `backend/config/settings.py` also retains an optional `DB_ENGINE=sqlite` fallback branch (`backend/db.sqlite3` exists on disk from earlier local work).
3. **Frontend Code & Contract Review**:
   - Verified `frontend/src/utils/date.ts` compares local calendar `YYYY-MM-DD` strings (`lead.follow_up_date < localToday`) rather than UTC timestamps, and `frontend/src/app/page.tsx` schedules a local-midnight state refresh.
   - Verified `frontend/src/api/leads.ts` sends trailing-slash DRF endpoints (`/leads/`, `/leads/stats/`, `/leads/${id}/`) matching `backend/leads/urls.py` and `frontend/next.config.ts` (`skipTrailingSlashRedirect: true`).
4. **Verification Scope Note**:
   - During the earlier implementation session, Django checks/migrations/tests (`4` tests) and frontend build/live browser verification were reported as passing on the prior build.
   - During this documentation-audit session, `backend\.venv\Scripts\python.exe` and `npm` could not be invoked inside the sandboxed shell, so automated checks were not re-executed here. Before final submission, run the documented commands in a local terminal to confirm the current Next.js + Django PostgreSQL build:
     - `cd backend && .\.venv\Scripts\Activate.ps1 && python manage.py test`
     - `cd frontend && npm run build`
