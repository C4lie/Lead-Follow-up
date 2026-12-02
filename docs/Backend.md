# Mini Lead Follow-Up Tracker — Backend Requirements
Version 2.0 | Companion to PRD v1.0 | Django REST Framework + PostgreSQL

## 1. Technology Stack
- **Framework:** Python with Django & Django REST Framework (DRF)
- **Database:** PostgreSQL (mandatory; do not use SQLite, localStorage, or static JSON)
- **ORM:** Django ORM (no unsafe raw SQL)
- **Configuration:** `.env` for database credentials and Django settings (`.env.example` committed without secrets)

## 2. Data Model (`Lead`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `id` | AutoField / BigAutoField | Primary key, immutable |
| `name` | CharField(max_length=255) | Required, trimmed, non-blank; indexed |
| `email` | EmailField(blank=True, null=True) | Optional individually; valid email if provided |
| `phone` | CharField(max_length=50, blank=True, null=True) | Optional individually; stored as text to preserve leading zeros |
| `status` | CharField(max_length=20) | Choices: `New`, `Contacted`, `Won`, `Lost`; default `New`; indexed |
| `follow_up_date` | DateField(blank=True, null=True) | Optional `YYYY-MM-DD` calendar date; indexed |
| `created_at` | DateTimeField(auto_now_add=True) | Immutable creation timestamp |
| `updated_at` | DateTimeField(auto_now=True) | Auto-updated timestamp |

**Validation:**
- `name` must be non-empty after trimming whitespace.
- At least one of `email` or `phone` must be non-empty.

## 3. REST API Endpoints
- `GET /api/leads/` — List leads. Supports `?search=<name>` (case-insensitive `icontains`) and `?status=<status>` (exact match, case-insensitive or title-case; `All` or empty omits filter). Both parameters combine with `AND`.
- `POST /api/leads/` — Create a new lead. Returns `201 Created` with the created record.
- `GET /api/leads/<id>/` — Retrieve a single lead. Returns `200 OK` or `404 Not Found`.
- `PUT /api/leads/<id>/` / `PATCH /api/leads/<id>/` — Update an existing lead. Returns `200 OK` with updated record, `400 Bad Request` on validation error, or `404 Not Found`.
- `GET /api/leads/stats/` — Return dashboard counts (`total`, `new`, `contacted`, `won`, `lost`, `overdue`) computed dynamically from PostgreSQL.

## 4. Overdue Business Logic
A lead is overdue if and only if:
1. `status` is `New` or `Contacted`.
2. `follow_up_date` is not null.
3. `follow_up_date` is strictly earlier than the user's current local calendar date.

`Won` and `Lost` leads, today's follow-ups, future follow-ups, and leads without a follow-up date are never overdue.
