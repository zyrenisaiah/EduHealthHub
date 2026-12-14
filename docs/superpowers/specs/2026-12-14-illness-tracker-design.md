# Illness tracker (phase 1 of "work boards + illness tracking")

> **REVISION 2026-12-15 (user decision): no learner names in version 1.** A report records the section, illness, date and an optional short note only. No learner name or id is stored or shown anywhere until the school confirms consent. Everything below that mentions names describes a later step that stays switched off. Where this note and the text below disagree, this note wins.


Date: 2026-12-14. Status: draft for approval. Repo: EduHealthHub (vanilla JS, Supabase via token RPCs).

## Intent and why
The clinic wants to see which illness is going around, in which section, per grade level and for the whole school, so it can act early (reminders, follow-ups, notices to advisers). Today the app has no record of sickness: each learner has an unused `visits` list and the existing "visit" screens are dental only. So the first job is a simple way to **report a sick learner**, and the second is **charts** built from confirmed reports.

This is phase 1. Phase 2 (separate design later) is the Monday.com-style work board for clinic tasks and clinic-to-teacher assignments; an outbreak flag will then create a board item.

## Goals
- Teachers report a sick learner in their own section; clinic staff can report for any section.
- Clinic (Doctor, Nurse) confirms or dismisses each report. Only confirmed reports are counted.
- A report shows only: learner name, section, illness group, date (plus optional short note and what happened: stayed in clinic / sent home / back in class).
- Charts: overall school, per grade level (11, 12), per section; by illness and over time.
- Outbreak flag: a section is flagged when 3 or more confirmed reports of the same illness fall within 7 days (threshold adjustable by the Doctor).
- Works on desktop and phones, light and dark, in the existing visual style.

## Non-goals
Diagnosis or treatment records; parent or learner notifications; a learner-facing view; automations; file attachments; exporting/printing (later); the work board (phase 2).

## Anti-goals (failure even if it "works")
- A name visible to a role that should not see it, including through charts, notifications, the audit log or error logs.
- Unconfirmed reports changing the counts.
- Free-text diagnoses replacing the fixed illness list.

## Who sees what (my call, to be confirmed)
| Role | Report | Names | Confirm/dismiss | Charts (counts) |
|---|---|---|---|---|
| Doctor, Nurse | any section | all | yes | all sections |
| Teacher | own section only (their advisory) | own section only | no | all sections, counts only |
| Dentist | no | no | no | all sections, counts only |

Counts are school-wide for every signed-in staff role; names never appear in a chart.

## Illness groups (fixed list, my call)
Flu-like illness, Fever, Cough/cold, Sore throat, Stomach illness (vomiting/diarrhea), Skin infection/rash, Rash with fever (measles/chickenpox-like), Eye infection (sore eyes), Dengue-like illness, Other (clinic must name it when confirming). Labels describe reported symptoms; they are not diagnoses.

## Approaches considered
1. **Illness tracker first, then boards (chosen by the user).** Smallest useful slice, lowest risk, and the board reuses it.
2. One combined "Work & Health" build: more complete, but a large single build.
3. Boards first, then tracker: closest to Monday.com but the new-value charts come last.

## How it fits the existing app (findings)
- All data goes through token-checked RPC functions; every table has RLS on. New table + RPCs follow that pattern (see `announcements`, `clinic_events`, `notifications`, `audit_log`).
- `accounts.adv` holds a teacher's advisory section; sections have grade, strand and number (`SECTIONS`, `secLabel`).
- Student names live in `students.data` (JSON). The report stores the learner id and section; the RPC adds the name on the server only for roles allowed to see it.
- The page CSP is strict (`script-src 'self'`), so charts are hand-drawn SVG, no library.
- Cloud sync exists for students/stock/notes; reports are read live through RPCs and the existing realtime refresh, not through the student sync.

## Design
**Data (new, additive):** `illness_reports`: id, learner_id, section_id, grade, illness (checked list), note (max 300), onset_date, reported_by, reported_role, reported_at, status (pending | confirmed | dismissed), decided_by, decided_at, disposition (clinic | sent_home | back_in_class, optional), other_label (max 40, required when illness is Other), rev. RLS on; no direct table access.
**RPCs (security definer, token-checked):** `app_add_illness_report`, `app_decide_illness_report` (Doctor/Nurse), `app_list_illness_reports` (names only where allowed), `app_illness_stats` (counts only, confirmed only, date range), `app_illness_settings` get/set (threshold and window; Doctor sets).
**Audit and notifications:** add and decide write to `audit_log`. New pending report and new outbreak flag create `notifications` for Doctor/Nurse. Notification text contains section and illness, never a name.
**UI:** new sidebar item "Illness tracker" (Records group), phone tab included. Page: period filter (7 days, 30 days, this school year, custom) and scope (Overall / Grade 11 / Grade 12); tiles (confirmed cases, top illness, flagged sections); bar chart by illness; line chart by day; per-grade stacked bars; section-by-illness table with flagged rows highlighted; clinic "Reports to review" queue (Confirm / Dismiss); "Report sickness" form (learner search limited by role). Empty states explain how to report.
**Privacy:** add a short paragraph to the Privacy page (what is recorded, who sees names, retention per school year). The school must confirm consent covers this.

## Testing
RPC permission tests in SQL for each role (own section, other section, counts, names); a unit check that unconfirmed reports never count; Playwright screenshots at 1500, 1000 and 390 px in light and dark; a check that no name appears in any chart, notification or audit entry.

## Left to the builder
Exact chart styling, colours per illness, form copy, section ordering, migration naming, and whether to test the migration on a Supabase branch (it costs) or apply the additive migration directly after approval.

## Needs the user's go-ahead before it happens
Applying the migration to the live Supabase project (new table and functions only; nothing existing is changed) and any push to the live repo.

## Calls made after the builder review (my calls, marked so they can be checked)
1. **Dates:** charts, the period filter and the outbreak window use `onset_date` (when the learner got sick), counted from confirmed reports only. Onset may be backdated at most 14 days. A flag can therefore appear when a late confirmation completes a 3-in-7-days window; the "new outbreak" notification fires at that moment.
2. **Retention:** version 1 only states it in the Privacy paragraph ("kept until the Doctor deletes them; review once per school year"). No automatic purge. A Doctor-only "delete reports older than one school year" action is a later step.
3. **"This term" is removed** because the app has no term dates. The filter offers 7 days, 30 days, this school year (June to March) and a custom range.
4. **What a teacher sees:** names and status of pending and confirmed reports in their own section, and the status of reports they filed themselves. Dismissed reports from other staff are hidden from teachers.
5. **"Other":** one extra field `other_label`; all Other cases count as one "Other" bucket in charts.
6. **Edge cases:** a teacher with no advisory section cannot report; other roles are denied; duplicate reports for the same learner and day are allowed but the clinic can dismiss them.

## Still the user's to decide
Whether the live release waits until the school has confirmed that its health-records consent covers sickness reports (see "Who sees what" and Privacy). If it waits, the feature is built and tested but not pushed or migrated until then.

## Revision 2026-12-15: version 1 has no names
- A report = one case: section, grade (from the section), illness, other_label if Other, onset date, optional note (max 300, with a hint not to type a name), disposition (optional), who reported and when, status.
- `learner_id` is not created in version 1; the report form has no learner search. The "Reports to review" queue shows section, illness, date and reporter.
- Counts and charts work exactly as designed. Teachers can report for their own section only and see the status of the reports they filed; the clinic sees all reports.
- Names are a later, separate step, added only after the user confirms the school's consent: it adds a nullable `learner_id` column, the search field and the role rules in the table above, behind an off-by-default setting.
- The release no longer needs to wait for consent, because no names are collected. The live migration and any push still need the user's go-ahead.
- Notes: the form warns "Do not type names or health details here"; the clinic can edit or delete a note.
