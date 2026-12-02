# Product Requirements Document (PRD)
## Mini Lead Follow-Up Tracker

| Document detail | Value |
|---|---|
| Organisation | TrueValue Platform |
| Version | 1.0 |
| Date | 2 December 2026 |
| Project type | Developer intern technical assignment |
| Development time | 2 hours |
| Scope | Local, single-user MVP |

## 1. Product overview

The Mini Lead Follow-Up Tracker is a lightweight CRM application that enables a salesperson to record potential customers, manage their sales status, schedule follow-ups and identify overdue follow-up activities. The application must retain saved records after a browser refresh.

## 2. Problem statement

Sales personnel often manage enquiries using spreadsheets, notes or manual reminders. This makes it difficult to find customer information, track progress and identify missed follow-ups. A simple, centralised interface should reduce this administrative effort and improve visibility of pending customer activities.

## 3. Objectives

- Enable users to create and update customer records.
- Make customer information easy to search and filter.
- Automatically identify overdue follow-ups using clear business rules.
- Preserve saved records across page refreshes.
- Deliver a functional, understandable application within two hours.

## 4. Target users and use cases

Primary user: a salesperson, sales executive or business owner managing customer enquiries.

Example: A salesperson receives an enquiry, creates a lead, contacts the customer, sets a follow-up date and eventually marks the lead as Won or Lost. If the follow-up date passes while the lead is New or Contacted, the application highlights it as overdue.

Potential industries include software sales, immigration consulting, real estate, education consulting and other enquiry-driven businesses. These are illustrative use cases, not additional implementation requirements.

## 5. Scope and priorities

### 5.1 Mandatory (P0)

- Add and edit leads.
- Validate required fields.
- Display all saved leads.
- Search by customer name.
- Filter by lead status, simultaneously with search.
- Set an optional follow-up date.
- Automatically flag overdue follow-ups.
- Persist created and edited records after page refresh.
- Run locally and submit source code, README and AI usage report.

### 5.2 Dashboard & UX (Mandatory)

- Clear empty states, validation messages and save feedback.
- Responsive, accessible interface built with React, TypeScript, and Tailwind CSS.
- Dashboard counters for total, new, contacted, won, lost, and overdue leads backed by PostgreSQL.

### 5.3 Out of scope

Authentication, role-based access, multi-user collaboration, external APIs, email/SMS notifications, automated reminders, lead deletion, cloud deployment, advanced reporting and full CRM integrations are not required. Do not prioritise optional features over the core assignment.

**Mandatory Stack:** React with TypeScript and Tailwind CSS (frontend), Python with Django REST Framework (backend), PostgreSQL with Django ORM (database), REST APIs using JSON, and `.env` configuration. localStorage, SQLite, or static JSON must not be used as primary storage.

## 6. Data requirements

| Field | Type | Required | Rules |
|---|---|---|---|
| Name | String | Yes | Must contain a non-empty customer name |
| Email | String | Conditional | At least one of email or phone must be provided |
| Phone | String | Conditional | At least one of email or phone must be provided; store as text to preserve leading zeros |
| Status | Enum | Yes | New, Contacted, Won, Lost |
| Follow-up date | Date | No | Calendar date; blank is permitted |
| Lead ID | Unique identifier | Internal | Recommended for reliably updating the correct record |

Recommended implementation defaults: trim whitespace, default new leads to New, validate email format when supplied, and store dates in YYYY-MM-DD format. These are implementation recommendations, not additional conditions specified by the original assignment.

## 7. Functional requirements and acceptance criteria

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| FR-01 | Create lead | User can enter lead details and save a valid record; it appears in the list. | P0 |
| FR-02 | Edit lead | User can open an existing lead, change its details and save the changes without creating a duplicate record. | P0 |
| FR-03 | Validate input | Missing name or missing both contact methods prevents saving; an optional blank follow-up date does not prevent saving. | P0 |
| FR-04 | List leads | Saved leads are displayed with name, contact information, status and follow-up date when provided. | P0 |
| FR-05 | Search leads | Searching by name displays matching leads; clearing search restores the applicable list. | P0 |
| FR-06 | Filter status | User can display New, Contacted, Won or Lost leads; an All option removes the status restriction. | P0 |
| FR-07 | Combine search and filter | When both controls are active, only records matching both conditions are displayed. | P0 |
| FR-08 | Manage follow-up date | User can assign, update or clear a follow-up date while creating or editing a lead. | P0 |
| FR-09 | Detect overdue | An overdue flag appears only for New or Contacted leads whose follow-up date is earlier than the user's local calendar date. | P0 |
| FR-10 | Recalculate overdue | Editing status or follow-up date updates the overdue indicator immediately after save. | P0 |
| FR-11 | Persist data | Created and edited records remain available after browser refresh. | P0 |
| FR-12 | Run locally | The application runs using the documented setup commands without requiring cloud deployment. | P0 |

Recommended search behaviour: case-insensitive partial name matching. This is a proposed implementation detail to make testing consistent.

## 8. Business rules

### 8.1 Lead statuses

| Status | Meaning |
|---|---|
| New | Newly recorded potential customer |
| Contacted | Customer has been contacted |
| Won | Customer agreed to purchase / sale succeeded |
| Lost | Customer is no longer interested / opportunity unsuccessful |

A typical journey is New → Contacted → Won or Lost. The original assignment does not impose mandatory transition restrictions; users may edit the status.

### 8.2 Overdue follow-up logic

A lead is overdue if and only if all three conditions are true:

1. A valid follow-up date exists.
2. The follow-up date is strictly earlier than the user's local calendar date.
3. The status is New or Contacted.

| Status | Past date | Today | Future date | No date |
|---|---|---|---|---|
| New | Overdue | Not overdue | Not overdue | Not overdue |
| Contacted | Overdue | Not overdue | Not overdue | Not overdue |
| Won | Not overdue | Not overdue | Not overdue | Not overdue |
| Lost | Not overdue | Not overdue | Not overdue | Not overdue |

Do not treat today's follow-up as overdue. Compare local calendar dates rather than elapsed hours or UTC midnight. Overdue is a derived indicator, not a fifth lead status.

## 9. User interface requirements

### 9.1 Main lead list

- Page heading: Lead Follow-Up Tracker.
- Add Lead action.
- Search by name input.
- Status filter with All and the four defined statuses.
- Lead list or table with customer name, contact information, status, follow-up date and Edit action.
- Clearly readable overdue indicator (for example, a red Overdue label).
- Recommended: clear empty state when no records match.

### 9.2 Add / Edit lead form

- Name, email, phone, status and follow-up date fields.
- Save action and a way to return to the list without saving.
- Recommended: inline validation messages and clear required-field indications.
- Edit mode should display existing saved values.

The form may be a modal, dedicated page or inline panel. The choice is left to the developer. Dashboard counters are optional.

## 10. User workflow

1. Open the application.
2. Select Add Lead.
3. Enter customer information and optionally set a follow-up date.
4. Save the record and view it in the lead list.
5. Search or filter to locate the customer.
6. Identify overdue follow-ups from the visual indicator.
7. Edit the lead and update its status or follow-up date.
8. Refresh the application and confirm saved changes remain available.

## 11. Technical and non-functional requirements

- Technology choice is open: any programming language or framework is permitted.
- Browser localStorage is acceptable; no backend or database is required.
- If localStorage is selected, load saved records on application startup and persist successful create/update operations.
- Use dummy customer data only for the assessment; do not enter real customer personal information into AI tools.
- Recommended: readable, modular code, usable layout, descriptive errors and no avoidable runtime errors during core flows.
- Recommended: ensure the interface is usable with keyboard navigation and does not rely on colour alone to communicate overdue status.
- Local storage is suitable for this prototype, not a guarantee of secure or durable production data storage. Clearing browser data may remove records.

## 12. Acceptance test checklist

| Test | Action | Expected result |
|---|---|---|
| AT-01 | Add lead with name and email only | Record saved |
| AT-02 | Add lead with name and phone only | Record saved |
| AT-03 | Add lead without name | Save rejected |
| AT-04 | Add lead without email and phone | Save rejected |
| AT-05 | Add lead without follow-up date | Saved; not overdue |
| AT-06 | Edit existing customer name/contact | Updated record appears without duplication |
| AT-07 | Search for a known name | Matching record shown |
| AT-08 | Filter each of the four statuses | Only matching records shown |
| AT-09 | Apply search and status filter together | Only intersection of both criteria shown |
| AT-10 | Set yesterday's date with New status | Overdue indicator shown |
| AT-11 | Set yesterday's date with Contacted status | Overdue indicator shown |
| AT-12 | Set today's or a future date on an active lead | No overdue indicator |
| AT-13 | Set past date on Won or Lost lead | No overdue indicator |
| AT-14 | Change overdue lead to Won | Overdue indicator disappears |
| AT-15 | Refresh after creating a lead | Created record persists |
| AT-16 | Refresh after editing a lead | Updated details and status persist |

## 13. Required live demonstration

1. Create a New lead with yesterday's follow-up date.
2. Verify the lead is marked Overdue.
3. Refresh and verify the record and overdue indicator remain correct.
4. Edit the lead and change its status to Won.
5. Verify the overdue indicator disappears.
6. Refresh again and verify the Won status persists.

## 14. Submission deliverables

1. Source code: ZIP archive or GitHub repository link.
2. README.md: project overview, prerequisites, installation instructions, local run commands and known limitations.
3. AI usage report: actual AI tool usage and evidence, or a statement that no AI was used.

### AI usage report template

| Tool | Model | Input tokens | Output tokens | Total tokens | Quota before/after | Evidence |
|---|---|---|---|---|---|---|
| To be completed | To be completed | Actual / unavailable | Actual / unavailable | Actual / unavailable | Actual / not applicable | Screenshot or export |

The candidate must explain what AI generated and what they reviewed, tested or corrected. Record real token figures only when exposed by the tool. Do not convert quota percentages into token counts or invent missing figures. If no AI is used, state “No AI used”. Free AI tools are permitted.

## 15. Suggested execution plan

| Elapsed time | Activity |
|---|---|
| 0–15 min | Project setup and basic UI |
| 15–40 min | Add/edit lead and validation |
| 40–60 min | Lead listing and search |
| 60–75 min | Status filtering |
| 75–90 min | Overdue logic |
| 90–100 min | Data persistence |
| 100–110 min | Functional testing |
| 110–120 min | README and AI usage report |

This schedule is advisory; the two-hour assignment duration is the actual constraint.

## 16. Definition of done

The MVP is complete when all P0 requirements and acceptance tests pass, the required live demonstration succeeds, the application runs locally from the submitted instructions, and the source code, README and truthful AI usage report have been submitted. Optional features must not compromise core functionality.

## 17. Source and assumptions

This PRD is based on the shared TrueValue Platform Developer Intern Technical Assignment explanation and the subsequent project requirements discussion. The original PDF was not independently inspected. The source does not specify a formal scoring rubric, exact technology stack, design system, transition restrictions or performance thresholds. Recommended defaults and optional enhancements are labelled as such. No production deployment or integration with the existing TrueValue CRM is implied.
