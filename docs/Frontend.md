# Mini Lead Follow-Up Tracker — Frontend Requirements
Version 1.0 | Companion to PRD v1.0 | Local single-user MVP

## 1. Goal and scope
Build a usable interface for a salesperson to create, edit, locate and track leads. The mandatory frontend stack is **React with TypeScript** and **Tailwind CSS**, communicating with the Django REST Framework backend over JSON REST APIs. localStorage, SQLite, or static JSON must not be used as primary storage.

## 2. Screens and components
| Component | Requirements |
|---|---|
| Main page | Heading, Add Lead action, search input, status filter, lead list |
| Lead list | Name, email, phone, status, follow-up date, overdue label, Edit action |
| Add form | Blank fields, status defaults to New, Save and Cancel |
| Edit form | Prefill saved values, update same ID, Save and Cancel |
| Feedback | Loading, empty list, no matching results, field errors, save errors and retry |
| Optional counters | Total, overdue, won and lost across all leads; only after core flows work |

Use a modal, inline panel or dedicated form page. Provide accessible labels, visible focus, readable status text and responsive layout. Do not rely on color alone for overdue.

## 3. Form and validation
| Field | Rules |
|---|---|
| name | Required; trim whitespace; reject blank |
| email | Optional individually; valid email format if supplied (recommended) |
| phone | Optional individually; string, preserve leading zeros and country prefix |
| status | New, Contacted, Won, Lost; default New when creating |
| follow_up_date | Optional date; YYYY-MM-DD or null; allow clearing |

At least one of email and phone must be nonblank. Display a clear error if both are missing. Keep input on failed saves. Disable duplicate submission while saving; close form only after success. Cancel must not save changes.

## 4. Search and filtering
- Search by customer name using case-insensitive partial matching via the backend API (`GET /api/leads/?search=<query>&status=<status>`).
- Status filter: All, New, Contacted, Won, Lost. Selecting All omits the status restriction.
- Apply search AND status conditions simultaneously at the database level via Django ORM, not exclusively in frontend memory.
- Show no-results feedback and a way to clear filters.
- Refresh the list and dashboard statistics after a successful write.

## 5. Overdue logic
Derive the indicator from the saved lead and the user's local calendar date. A lead is overdue only when status is New or Contacted and a non-null follow-up date is strictly earlier than today. Today, future dates, blank dates, Won and Lost are never overdue. Use local year/month/day to construct YYYY-MM-DD; do not use UTC date conversion. Recompute on render after edits, when returning to the page and when local midnight passes if the page remains open. Do not store overdue as a status or persist it.

## 6. Integration contract
For the full-stack variant, use the API defined in Backend.md. Default base URL may be configured for local development. JSON keys: id, name, email, phone, status, follow_up_date. Status values use title case exactly as shown above.

| User operation | API | UI behaviour |
|---|---|---|
| Open/refresh | GET /api/leads | Load saved records |
| Add | POST /api/leads | Insert returned record or refetch list |
| Edit | PUT /api/leads/{id} | Replace same record or refetch list |
| Search/filter | Local list | Apply both filters immediately |

Send all editable fields for PUT, including null for a cleared date. Render server validation errors next to relevant fields. If network/server failure occurs, show an error and retry option; never report a failed save as successful. In this variant the database is authoritative, not localStorage. For the original frontend-only alternative, replace API calls with a storage adapter that loads and saves records in localStorage; retain identical behaviour.

## 7. Acceptance checklist
- [ ] Add leads with email only or phone only.
- [ ] Reject missing/blank name and both contacts blank.
- [ ] Edit without duplication; cancel without modifying records.
- [ ] Search by name; filter each status; combine both.
- [ ] Yesterday + New or Contacted shows Overdue.
- [ ] Today, future, blank date, Won or Lost does not show Overdue.
- [ ] Change an overdue lead to Won; flag disappears.
- [ ] Clear an existing follow-up date; flag disappears.
- [ ] Created and updated leads survive browser refresh.
- [ ] Loading and failed save states do not misrepresent data.

## 8. Delivery
Document setup/run instructions, limitations, and actual AI usage with evidence. Prioritize the PRD's mandatory features. Authentication, deletion, notifications, deployment and advanced reports are out of scope. This is a requirements document, not frontend source code.
