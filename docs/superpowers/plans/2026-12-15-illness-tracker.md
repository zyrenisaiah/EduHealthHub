# Illness Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Staff report a sick learner by section (no names); the clinic confirms; charts show confirmed illness per section, per grade level and for the whole school, with an outbreak flag.

**Architecture:** One new table plus token-checked RPCs in Supabase (same pattern as `app_ann_*` / `app_ev_*`), a new client file `illness.js` (state, loaders, pure aggregation, SVG charts, view), and small edits to the nav, view table, ACT map, script tags and CSS.

**Tech Stack:** Vanilla JS (no build step), Supabase Postgres RPC (`security definer`), hand-drawn SVG, Playwright 1.56 for UI checks, Node `assert` for pure-function tests.

**Spec:** `docs/superpowers/specs/2026-12-14-illness-tracker-design.md` (read the "REVISION 2026-12-15: no learner names" note first; it wins over the text above it).

## Global Constraints

- No learner name or learner id is stored, sent, shown, logged or put in a notification. The note field hint reads exactly: `Do not type names or health details here`.
- Roles: Doctor, Nurse, Dentist, Teacher. Doctor/Nurse report for any section and confirm/dismiss. Teacher reports only for the section in `accounts.adv`. Dentist cannot report and sees counts only.
- Illness values (exact strings, also the DB check): `Flu-like illness`, `Fever`, `Cough/cold`, `Sore throat`, `Stomach illness`, `Skin infection/rash`, `Rash with fever`, `Eye infection`, `Dengue-like illness`, `Other`.
- Disposition values (optional): `clinic`, `sent_home`, `back_in_class`. Status values: `pending`, `confirmed`, `dismissed`.
- Only `confirmed` reports count. Charts, the period filter and the outbreak window use `onset_date`; onset may be at most 14 days in the past and never in the future. Note max 300 characters; `other_label` max 40 and required when illness is `Other` at confirmation.
- Outbreak flag defaults: threshold 3 confirmed reports of the same illness in the same section within a window of 7 days (`ill_settings`, Doctor can change).
- Period filter options: `7 days`, `30 days`, `This school year` (1 June to 31 March; before June use the previous June), `Custom`. No "this term".
- CSP is `script-src 'self'`: no inline scripts, no CDN. Charts are inline SVG built as strings.
- Look: reuse existing classes (`.panel`, `.head`, `.eyebrow`, `.btn`, `.pill`, `.inp`, `.field`) and tokens (`--accent`, `--surface`, `--line`, `--muted`); must work in light and dark and at 390 px with no horizontal scroll.
- Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01VsbpKxs2gGDhuDe5jtRhCu`.
- **Never apply the migration to the live Supabase project (`myfcltwnunmrtiymkths`) and never `git push` without the user's explicit "yes" in the chat for that action.**

## Review Focus

1. A teacher with `adv` empty or a section that is not theirs posts a report: denied with `NOT_ALLOWED`.
2. A pending or dismissed report must not change any chart count or flag.
3. Reporting twice for the same section, illness and day is allowed; both count once confirmed.
4. Onset 15 days ago, or tomorrow: `BAD_INPUT`.
5. A note containing a typed name cannot be detected; the form hint is the only guard, so notes must never be copied into notifications, audit details or chart labels.

## File Structure

- Create `docs/db/2026-12-15-illness-reports.sql`: table, RLS, settings table, five RPCs (one file, applied as one migration).
- Create `tests/illness.sql.md`: SQL test script (run inside a rolled-back transaction) with expected results.
- Create `illness.js`: state `S.il`, `ilLoad`, pure helpers, chart SVG builders, `illnessView`, form and queue renderers.
- Create `tests/illness.test.js`: Node tests for the pure helpers; `tests/illness.ui.js`: Playwright checks.
- Modify `core.js` (NAV, view table, privacy text), `nav.js` (icon, group), `app.js` (ACT handlers, form submit), `style.css`, and the five `*.html` files (script tag).

---

### Task 1: Database objects and permission tests

**Files:**
- Create: `docs/db/2026-12-15-illness-reports.sql`
- Create: `tests/illness.sql.md`

**Interfaces:**
- Produces RPCs (all `security definer`, `set search_path to 'public','extensions'`, first line `a:=public.ehh_auth(p_token)`):
  - `app_ill_add(p_token text, p_data jsonb) returns void`; keys `sec, illness, other_label, onset, note, disp`
  - `app_ill_decide(p_token text, p_id bigint, p_status text, p_other_label text default null) returns void`
  - `app_ill_list(p_token text, p_from date, p_to date) returns jsonb`: array of `{id, sec, grade, illness, other_label, onset, note, disp, status, by, role, at}`
  - `app_ill_stats(p_token text, p_from date, p_to date) returns jsonb`: `{rows:[{sec, grade, illness, onset, n}], flags:[{sec, illness, n, first, last}], settings:{threshold, win}}` (confirmed only)
  - `app_ill_settings(p_token text, p_threshold int default null, p_win int default null) returns jsonb`: `{threshold, win}`; setting allowed for Doctor only, threshold 2 to 20, win 3 to 30.

- [ ] **Step 1: Write `tests/illness.sql.md`** as a script of `begin; ... rollback;` blocks, each with expected output, covering: teacher own section ok; teacher other section `NOT_ALLOWED`; teacher with null adv `NOT_ALLOWED`; Dentist add `NOT_ALLOWED`; Nurse add is stored `confirmed`; teacher add is stored `pending` and creates one notification per active Doctor/Nurse with no learner data in `body`; onset 15 days ago and tomorrow `BAD_INPUT`; illness not in list `BAD_INPUT`; `Other` confirm without label `BAD_INPUT`; stats ignore pending/dismissed; 3 confirmed same section+illness within 7 days appear in `flags`, 2 do not; Teacher `app_ill_list` returns only own-section pending/confirmed plus reports they filed; Dentist list is `[]`; Teacher `app_ill_settings` write `NOT_ALLOWED`.
- [ ] **Step 2: Write `docs/db/2026-12-15-illness-reports.sql`** creating `illness_reports` (columns per the spec, `rev bigint default nextval('ehh_rev')`, checks for illness/status/disp/note length/other_label length), `ill_settings` (id=1 check, threshold default 3, win default 7), enabling RLS on both with no policies, and the five RPCs. Outbreak notification rule inside `app_ill_decide`: when a report becomes `confirmed`, if some window of `win` days containing its onset holds at least `threshold` confirmed reports of the same section+illness, insert a `notifications` row (kind `outbreak`, title `Possible outbreak: <section label>`, body `<illness>: <n> cases in <win> days`) for active Doctor/Nurse accounts, unless one with the same title and body already exists in the last `win` days. Write `ehh_log(a,'illness_add'|'illness_decide', sec, jsonb_build_object('illness',illness,'status',status))` (never the note).
- [ ] **Step 3: Run each SQL test block** through the Supabase `execute_sql` tool as one `begin; <migration>; <test>; rollback;` call per block (nothing persists). Expected: every block returns the expected value from Step 1; fix the SQL until all pass.
- [ ] **Step 4: Commit** `docs/db/2026-12-15-illness-reports.sql` and `tests/illness.sql.md` ("Illness tracker: database design and tests"). Do not apply to the live project.

### Task 2: Client data layer and pure helpers

**Files:**
- Create: `illness.js` (data part), `tests/illness.test.js`

**Interfaces:**
- Consumes: `rpc(fn,args)`, `TOK`, `CLOUD_ON`, `S`, `SECT_UI`, `secLabel(sec)`, `cloudErr(e)` (existing globals).
- Produces (global functions in `illness.js`):
  - `ILL_LIST: string[]` (the ten exact illness values, in the Global Constraints order)
  - `ilRange(kind: '7d'|'30d'|'year'|'custom', today: Date, custom?: {from:string,to:string}) -> {from:string,to:string}` (`YYYY-MM-DD`)
  - `ilByIllness(rows) -> [{illness,n}]` sorted by `n` desc; `ilByDay(rows, from, to) -> [{day,n}]` with zero days filled; `ilByGrade(rows) -> {11:[{illness,n}],12:[...]}`; `ilBySection(rows) -> [{sec,grade,total,byIllness:{[illness]:n}}]` ordered like `SECT_UI`; `ilScope(rows, scope:'all'|11|12) -> rows`.
  - `async ilLoad(force?: boolean) -> void`: calls `app_ill_stats` (all roles) and `app_ill_list` (not for Dentist), stores in `S.il = {rows,flags,settings,reports,range,scope,loaded,err,t}`, re-renders when the signature changed and the user is not typing (mirror `plLoad` in `plan.js`).

- [ ] **Step 1: Write failing tests in `tests/illness.test.js`** (Node `assert`, load `illness.js` with `vm` and stub globals): `ilRange('7d', new Date(2026,11,15))` equals `{from:'2026-12-09',to:'2026-12-15'}`; `ilRange('year', new Date(2026,11,15))` from `2026-06-01` to `2027-03-31`; `ilRange('year', new Date(2026,2,10))` from `2025-06-01`; `ilByIllness` on 3 Fever + 1 Cough rows returns Fever first with n 3; `ilByDay` fills a zero day between two counted days; `ilBySection` keeps `SECT_UI` order; `ilScope(rows,11)` drops grade 12.
- [ ] **Step 2: Run** `node tests/illness.test.js`. Expected: FAIL (functions not defined).
- [ ] **Step 3: Implement** the helpers and `ilLoad` in `illness.js` (pure helpers take plain arrays; no DOM). `ilLoad` throttles to one call per 20 s unless `force`.
- [ ] **Step 4: Run** `node tests/illness.test.js`. Expected: all assertions pass.
- [ ] **Step 5: Commit** ("Illness tracker: data layer and aggregation helpers").

### Task 3: Page UI, navigation and wiring

**Files:**
- Modify: `illness.js` (view part), `core.js` (NAV and view table at lines ~48 and ~227), `nav.js` (`IC` and `GRP`), `app.js` (`ACT`), `style.css`, `doctor.html`, `nurse.html`, `dentist.html`, `teacher.html`, `index.html` (add `<script src="illness.js?v=…" defer></script>` after `plan.js`)
- Test: `tests/illness.ui.js`

**Interfaces:**
- Consumes: Task 2's helpers and `S.il`.
- Produces: `illnessView() -> string`; ACT keys `ilreport`, `ilsave` (form submit), `ildecide` (`data-id`, `data-s`), `ilperiod`, `ilscope`, `ilsettings`.

- [ ] **Step 1: Write the failing UI check** `tests/illness.ui.js` (Playwright, local server on 8766, DEMO login per role, stub `rpc` to return fixture rows): for Doctor the nav has "Illness tracker" and the page shows the four tiles, the bar chart, the section table and the review queue; for Teacher there is a report form limited to their section and no queue; for Dentist no form; at 390 px `document.documentElement.scrollWidth <= 390` in light and dark; no text on the page matches any `DEMO` learner name.
- [ ] **Step 2: Run it.** Expected: FAIL (page not found).
- [ ] **Step 3: Add the view.** `NAV` entry `['illness','Illness tracker']` for all four roles (after Students for Doctor/Nurse/Dentist, after "My advisory" for Teacher); register `illness:illnessView` in the `shell()` body table; in `nav.js` add an icon path to `IC.illness` and `illness:'Records'` to `GRP` (Teacher also uses Records).
- [ ] **Step 4: Implement `illnessView`**: header with eyebrow "Clinic"; period select and Overall/Grade 11/Grade 12 scope buttons; tiles (confirmed cases, top illness, flagged sections); SVG bar chart by illness, SVG line chart by day, stacked bar per grade, section-by-illness table with flagged rows highlighted and a `⚠` pill; Doctor/Nurse "Reports to review" queue (section, illness, onset, reporter, Confirm/Dismiss; `Other` asks for a label); "Report sickness" panel (section select, illness select, onset date, optional disposition, note with the exact hint) shown to Teacher (own section fixed) and Doctor/Nurse; Doctor-only threshold/window settings; offline panel when `!CLOUD_ON` like `plOffline()`; empty states with one line telling the user how to report.
- [ ] **Step 5: Wire ACT handlers** in `app.js` and the form submit through the same submit hook used for `annform` in `plan.js` (call `app_ill_add` / `app_ill_decide` / `app_ill_settings`, toast on success, `ilLoad(true)`).
- [ ] **Step 6: Style** with new `.il-*` classes in `style.css` (reuse tokens; dark-mode safe; at 390 px tiles stack, tables scroll inside their own `overflow-x:auto` wrapper).
- [ ] **Step 7: Run** `node tests/illness.test.js` and `node tests/illness.ui.js`. Expected: pass. Take screenshots at 1500, 1000 and 390 px in light and dark for Doctor and Teacher and read them.
- [ ] **Step 8: Commit** ("Illness tracker: page, navigation and wiring").

### Task 4: Privacy text and no-name audit

**Files:**
- Modify: `core.js` (the `privacy:{t:'Privacy Policy',b:[...]}` entry near line 132), `PRIVACY-PACK.md`
- Test: `tests/illness.ui.js` (extend)

- [ ] **Step 1: Extend the UI check**: with fixture reports whose notes contain the text `NAMEPROBE`, assert the string never appears in any chart, tile, table, notification text (call the notification builder with the fixture) or the audit detail the client sends.
- [ ] **Step 2: Run.** Expected: FAIL for any place that echoes notes; fix by never rendering `note` outside the clinic review queue and the reporter's own row.
- [ ] **Step 3: Add one paragraph** to the Privacy Policy text and to `PRIVACY-PACK.md`: sickness reports record the section, illness group, date and an optional note, never a learner's name; kept until the Doctor deletes them, reviewed once per school year; counts are visible to signed-in staff.
- [ ] **Step 4: Run** all three test commands. Expected: pass. **Commit** ("Illness tracker: privacy text and no-name checks").

### Task 5: Release gate (needs the user)

- [ ] **Step 1:** Show the user the screenshots and the SQL test results, and ask separately: (a) apply `docs/db/2026-12-15-illness-reports.sql` to the live Supabase project, (b) push to `origin main`.
- [ ] **Step 2:** On a "yes" to (a) only, apply with the Supabase `apply_migration` tool, run the Task 1 read-only checks (`app_ill_stats` as Doctor returns empty arrays), then on a "yes" to (b) push with `git -c push.negotiate=true push origin main` and confirm the live page loads the new nav item.
