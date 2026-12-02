Mini Lead Follow-Up Tracker — Implementation Phases
Version 1.0 | AI coding agent execution guide | Time budget: 120 minutes
1. Source of truth and execution rules
Read Mini_Lead_Follow_Up_Tracker_PRD.md (or PRD.md if renamed), Frontend.md, Backend.md, and this file before coding. The PRD governs product scope and acceptance criteria; frontend/backend documents define their respective contracts. This file defines execution order, not new product features.

Choose one implementation mode before coding:
- **Mandatory Full-Stack Mode:** React + TypeScript + Tailwind CSS frontend, Python + Django REST Framework backend, PostgreSQL database via Django ORM, and `.env` configuration. Use the `Backend.md` contract.
Do not use localStorage, SQLite, or static JSON as the primary data storage mechanism. Time allocations below are planning targets, not measured results or guarantees.
Agent operating protocol
- Inspect existing files and dependencies first; preserve working code.
- Keep a single checklist with phase status: NOT STARTED, IN PROGRESS, PASS, FAIL, or SKIPPED (with reason).
- Execute phases in order. Run the relevant checks at each gate; fix blockers before dependent work. Do not claim a pass without executed evidence.
- Use concise prompts and targeted file reads; avoid repeated repository scans, unrelated refactors, extra packages and speculative features.
- Record actual AI tool/model usage and quota evidence at the start and end, and per phase where exposed. Mark unavailable figures as unavailable.
- Use dummy lead data only. Do not deploy or introduce authentication, deletion, notifications, advanced reports or CRM integrations.
2. Phase roadmap
Phase	Work	Target minutes	Cumulative
0	Requirements and setup decisions	5	5
1	Project scaffold and shared contract	10	15
2	Backend/database or storage adapter	20	35
3	Frontend lead list and add/edit forms	25	60
4	Search, status filter and overdue logic	15	75
5	Integration and persistence verification	15	90
6	Testing, bug fixes and UI feedback	20	110
7	Documentation, AI report and live demo	10	120


Phase 0 — Requirements and planning (5 min)
- [ ] Read all requirement documents; identify mandatory P0 requirements FR-01 through FR-12 and AT-01 through AT-16.
- [ ] Select implementation mode, technology stack and local run strategy.
- [ ] Capture initial AI usage/quota evidence if available.
- [ ] Identify contradictions or existing-code blockers; preserve PRD scope.
Exit gate: Mode, stack, assumptions and planned deliverables recorded. No application code required yet.
Phase 1 — Project scaffold and shared contract (10 min)
- [ ] Create minimal project structure and install only necessary dependencies.
- [ ] Define lead fields: id, name, email, phone, status, follow_up_date.
- [ ] Agree on title-case statuses: New, Contacted, Won, Lost; default New on creation.
- [ ] Define nullable optional fields and YYYY-MM-DD calendar dates; phone remains text.
- [ ] Start the frontend and, for full-stack, backend development server locally; document commands and configuration.
Exit gate: Project starts locally and both sides agree on the lead contract. FR-12 partially verified; final clean setup tested in Phase 7.
Phase 2 — Data persistence and backend (20 min)
Full-stack mode
- [ ] Create durable database and repeatable initialization/migration; preserve data across restarts.
- [ ] Implement GET /api/leads (200, array), POST /api/leads (201, created record), PUT /api/leads/{id} (200, updated record).
- [ ] Generate immutable IDs; update existing record only; require all editable fields on PUT, including status; allow optional fields to be cleared with null.
- [ ] Validate trimmed nonblank name, at least one contact, allowed status and valid date; supplied email format validation is recommended.
- [ ] Return consistent JSON errors: 400 invalid request, 404 unknown lead, 500 unexpected error. Failed writes must leave existing data unchanged.
- [ ] Use parameterized queries/ORM and local-origin CORS if required. Do not expose secrets or stack traces.
- [ ] Test empty list, valid and invalid create, update, unknown ID and database restart.
Minimum assignment mode
- [ ] Implement localStorage load, list, create and update operations with stable IDs and consistent field validation.
- [ ] Preserve existing records; handle storage read/write failures without false success.
- [ ] Mark API/database-specific checks SKIPPED with reason; test browser refresh instead.
Exit gate: Valid records can be created and updated reliably; invalid records are rejected; persistence survives reload or restart as applicable. Covers data-layer portions of FR-01, FR-02, FR-03 and FR-11.
Phase 3 — Frontend lead management (25 min)
- [ ] Build main page with Add Lead action, list, search input and status selector.
- [ ] Display name, contact details, status, date and Edit action.
- [ ] Implement Add and Edit forms with required fields, optional date, Save and Cancel.
- [ ] Validate blank name and missing both contacts; preserve phone leading zeros; permit clearing date.
- [ ] Prefill edit form; preserve record ID; cancel without saving.
- [ ] Connect forms and list to API or selected storage adapter; prevent duplicate submission and retain form values on failure.
Exit gate: Add with email only or phone only; reject invalid input; edit without duplication; display saved records. Verify AT-01–AT-06. Covers FR-01–FR-04 and FR-08.
Phase 4 — Search, filtering and overdue logic (15 min)
- [ ] Implement case-insensitive partial name search (recommended default).
- [ ] Filter by All, New, Contacted, Won and Lost.
- [ ] Combine search AND status filter; clearing either retains the other.
- [ ] Derive overdue from local calendar date: valid date strictly before today AND status New or Contacted.
- [ ] Never flag today, future, blank dates, Won or Lost; do not store overdue as an additional status or database field.
- [ ] Recompute after edits and page return; account for local midnight if page remains open (Frontend.md).
- [ ] Display clear overdue text, not color alone.
Exit gate: AT-07–AT-14 pass. Clearing a date and changing status immediately remove obsolete overdue labels. Covers FR-05–FR-10.
Phase 5 — Integration and persistence (15 min)
- [ ] Confirm startup loads saved leads from the selected authoritative storage.
- [ ] Verify successful creates and edits update the UI consistently.
- [ ] Verify browser refresh preserves new records, edited fields and status.
- [ ] Full-stack only: restart API and confirm database records persist; test failed API request and retry; verify no false success.
- [ ] Verify an overdue lead changed to Won remains Won after refresh.
Exit gate: AT-15 and AT-16 pass and full create/edit/list flows work end to end. Covers FR-11 and integration of prior requirements.
Phase 6 — QA and bug fixing (20 min)
Run every PRD test; record actual outcome and evidence. Use dummy records and dates relative to the user's local date.
Test IDs	Verification
AT-01–02	Email-only and phone-only creation
AT-03–04	Missing name or both contacts rejected
AT-05–06	Blank date accepted; edit without duplication
AT-07–09	Name search, all statuses, combined filtering
AT-10–11	Yesterday + New/Contacted is overdue
AT-12–13	Today/future and Won/Lost are not overdue
AT-14	Change overdue lead to Won; flag disappears
AT-15–16	Refresh after create and edit; data persists


- [ ] Additional checks: clear date, cancel edit, no results, failed save, invalid status/date (backend where applicable), no duplicate writes, no avoidable runtime errors.
- [ ] Provide loading/empty/error feedback and accessible labels, keyboard focus and readable layout as described in Frontend.md.
- [ ] Add optional dashboard counters only if mandatory tests already pass and time remains.
- [ ] Retest any fixed defect and its related flows.
Exit gate: All mandatory tests pass or unresolved failures are explicitly documented. A failed mandatory test prevents a complete/PASS declaration.
Phase 7 — Documentation and final demonstration (10 min)
- [ ] Write README.md: overview, prerequisites, installation, run commands, configuration, database setup if applicable, known limitations.
- [ ] Verify the documented local setup/run commands; do not erase working data during testing.
- [ ] Prepare source ZIP or GitHub repository link.
- [ ] Write AI_USAGE_REPORT.md with actual tool/model, input/output/total tokens where available, quota before/after, screenshot/export evidence, and manual review/corrections. If no AI used, say so. Never estimate missing token figures from quota percentages.
- [ ] Run the mandatory live demo: create New lead dated yesterday → verify Overdue → refresh → change to Won → verify flag disappears → refresh → verify Won persists.
- [ ] Produce final implementation summary with test outcomes and unresolved limitations.
Exit gate: Local run verified, source and reports ready, live demo succeeds, all P0 acceptance tests pass. Otherwise report PARTIAL/FAIL with exact blockers.
3. Phase execution report template
Update after every phase; do not fill with fabricated results.
Field	Actual value
Phase	Number and name
Status	NOT STARTED / IN PROGRESS / PASS / FAIL / SKIPPED
Changes	Files changed and functionality delivered
Checks executed	Commands and observed results
Acceptance tests	IDs and actual outcomes
AI usage	Actual counts/evidence or unavailable
Blockers	Remaining issues or none observed
Next action	Next phase or required fix


4. Definition of done
All FR-01–FR-12 and AT-01–AT-16 verified, live demo passed, selected storage persists changes, local instructions verified, source code and truthful AI usage report delivered. Optional features are not release blockers. No production readiness or integration with TrueValue CRM is implied.
5. AI starter prompt
Read all four documentation files. Treat the PRD as primary authority and Phases.md as the implementation sequence. Confirm the implementation mode and stack in your plan, then execute the phases sequentially. Report actual checks after each phase, fix failures before proceeding, and minimize unnecessary token usage. Do not add out-of-scope features or claim tests passed without running them. Stop at the assignment boundary and report any incomplete work honestly.