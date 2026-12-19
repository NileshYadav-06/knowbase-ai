# PROGRESS.md — Knowbase AI

## 1. Project Status

**Overall Status:** In Progress

**Current Phase:** None. All planned phases (0–11) are completed

**Current Task:** None. The extras in `IMPLEMENTATION_PLAN.md` (P1) are optional

**Last Updated:** 2026-12-19

## 2. Phase Tracking

| Phase | Name | Status |
|---|---|---|
| 0 | Environment Setup | Completed |
| 1 | Project Foundation | Completed |
| 2 | Database Foundation | Completed |
| 3 | Authentication | Completed |
| 4 | App Shell and Landing Page | Completed |
| 5 | PDF Upload and Management | Completed |
| 6 | PDF Processing and Embeddings | Completed |
| 7 | Semantic Search, RAG and Chat API | Completed |
| 8 | AI Chat Workspace | Completed |
| 9 | Dashboard Data, Settings and Account | Completed |
| 10 | Testing and Security | Completed |
| 11 | Portfolio Readiness | Completed |

Status options:
- Not Started
- In Progress
- Blocked
- Completed

## 3. Current Work

### Current Objective
None. Phase 11 is completed.

### Completed Tasks
- [x] PRD reviewed.
- [x] Technology stack reviewed.
- [x] Architecture documented.
- [x] Implementation plan approved.
- [x] Claude project instructions finalized.

### In Progress
- Nothing currently.

### Pending Tasks
- [x] T0.1 Visual Studio 2022 Build Tools (C++).
- [x] T0.2 PostgreSQL 18.7 + pgvector 1.0.0 in WSL2 Ubuntu 24.04 (official packages).
- [x] T0.3 Ollama 0.40.22; nomic-embed-text (768 dims) and qwen2.5:3b (~72 tokens/s warm, fully on GPU, first load ~29 s).
- [x] T0.4 Gemini API key added to `backend/.env` by the user.
- [x] T0.5 `knowbase` user (not superuser) and database created; vector search verified from Windows.

## 4. Completed Features

| Feature | Completion Date | Notes |
|---|---|---|
| Phase 1 foundation (Next.js 16 + Tailwind 4 tokens, Express 5, /api proxy, health check, error format) | 2026-12-16 | Verified in browser and with curl |
| Phase 2 database (8 tables, first migration, vector index, Prisma client, database status in health check) | 2026-12-19 | 9 automated tests pass (`npm test` in `backend/`) |
| Phase 3 authentication (register, login, logout, sessions, login and register pages, route protection) | 2026-12-19 | 18 automated tests pass; full flow checked in the browser on desktop and mobile. Change password and delete account come in Phase 9 |
| Phase 4 app shell and landing page (landing page with working source example, privacy page, sidebar, mobile menu, shared components) | 2026-12-19 | Checked in the browser at 375, 768 and 1280 px, with the keyboard, and with the backend stopped. Documents and chat pages are empty until Phases 5 and 8 |
| Phase 5 documents (upload by choosing or dropping, private storage, library with search, filter, sort and pages, details page, open, rename, delete) | 2026-12-19 | 29 automated tests pass; checked in the browser. Documents stay "Processing" until Phase 6. "Start chat" for one document comes with the chat (Phases 7 and 8) |
| Phase 6 processing (page text, chunks, local embeddings, background worker, retry, live status, page preview) | 2026-12-19 | 40 automated tests pass on a separate test database. A 1,000-page PDF took 52 s in the background |
| Phase 7 answers (search by meaning, Gemini with Ollama as backup, checked citations, chat API) | 2026-12-19 | 59 automated tests pass. Also tried with both real AIs on 11 questions and 3 PDFs. No chat screen yet (Phase 8) |
| Phase 8 chat (new chat with document choice, chat history in the sidebar, answers with clickable sources, source panel with the marked sentence, copy, rename, delete, try again, Gemini notice) | 2026-12-19 | Checked in the browser on desktop and phone with Gemini and the local AI, including a lost connection, an unanswered question and a deleted document |
| Small read-only admin page (status, numbers, failure reasons, accounts with last login) with an `ADMIN` role | 2026-12-19 | Requested after Phase 8. 67 automated tests pass. Admin role only through `npm run make-admin`; forgotten passwords through `npm run set-password` |
| Phase 9 dashboard and settings (real numbers, recent documents and chats, name, Gemini on or off, AI status, password change, account deletion) | 2026-12-19 | 74 automated tests pass; checked in the browser with a separate copy of the app and the test database |
| Phase 10 testing and security (PRD test plan, 30-question evaluation, security review, accessibility check) | 2026-12-19 | 81 automated tests passed. All results and known limits are in `TEST_REPORT.md` |
| Phase 11 portfolio readiness (README, demo PDFs, screenshots, interview notes) | 2026-12-19 | README followed step by step on a fresh copy with a new Ubuntu and database: setup, demo with both AIs and all 82 tests work. Not repeated: installing Node.js, Ollama and WSL itself |
| New landing page, and a light, dark and system theme for the whole app | 2026-12-20 | Requested after Phase 11. All pages checked in both themes for contrast, layout and switching |
| Question before logging out, red logout button, hand pointer on everything clickable, new FAQ, call to action and footer | 2026-12-20 | Checked in both themes, with the keyboard and at 5 screen widths |
| Scroll animations on the landing page with Motion (Framer Motion) | 2026-12-20 | Steady 60 frames per second, also with a 4 times slower processor. Respects "reduce motion", and everything is visible without JavaScript |
| Menus, windows, messages and pages open and close smoothly | 2026-12-20 | Plain CSS (`@starting-style`), 150 to 350 ms. Measured frame by frame on phone and computer size |

Only list features that are implemented and verified.

## 5. Known Bugs and Issues

| ID | Issue | Severity | Status | Notes |
|---|---|---|---|---|
| B1 | First `next dev` after install crashed (0xC0000409, Turbopack native) | Low | Monitoring | Second start worked; restart dev server if it recurs |
| B2 | `vector.dll` blocked by Smart App Control on Windows | High | Resolved 2026-12-19 | PostgreSQL 18.7 + pgvector 1.0.0 run in WSL2 Ubuntu on port 5433 |
| B3 | WSL stops Ubuntu (and PostgreSQL) when idle | Medium | Resolved 2026-12-19 | Run `npm run db:start` in `backend/` after each Windows start; `npm run db:stop` stops it |
| B4 | `npm audit` reports 3 high warnings (one `effect` ReDoS inside the Prisma 7.10.1 command line tool) | Low | Monitoring | App code does not use it for requests; the offered fix is a downgrade to Prisma 6. Update when Prisma releases a fix |
| B5 | Footer has no Contact link until `NEXT_PUBLIC_CONTACT_EMAIL` is set in `frontend/.env.local` | Low | Open | The user decides which address may be public (PRD 7.1 asks for a contact link) |
| B6 | Text in Hindi and similar scripts loses some letters when it is read from a PDF | Medium | Known limitation | Comes from how PDFs store these scripts. The embedding model is also made for English |
| B7 | Very dense text (long number tables, Chinese) can be longer than the 2,048 tokens the embedding model reads, so the end of such a chunk is not searchable | Low | Known limitation | A smaller `CHUNK_SIZE` helps. Normal English chunks use about 630 tokens |
| B8 | The small local model sometimes writes clumsy sentences or repeats a detail wrongly | Medium | Known limitation | Its sources are always real, so answers can be checked. Gemini is clearly better |
| B9 | The first local answer after a break can take about a minute | Low | Known limitation | Ollama has to load the model. The time limit for requests is 3 minutes |
| B10 | A small malicious PDF could freeze the whole server | Critical | Resolved 2026-12-19 | PDFs are read in a separate thread with time and memory limits |
| B11 | The fix for B10 broke PDF reading with `npm run dev`: every PDF was "damaged" | Critical | Resolved 2026-12-19 | The thread copied the start options and watch mode of the server. Now it gets neither, and no passwords or keys either. With a new test |
| B12 | The first upload after a fresh install could restart the server with `npm run dev` | Medium | Resolved 2026-12-19 | Watch mode also watched the files the thread loads. Same fix as B11 |
| B13 | Phones: the dashboard was wider than the screen when a chat had a long title | Medium | Resolved 2026-12-20 | The list column grew with the title. Earlier checks missed it, because they compared with `innerWidth`, which grows too. Now they compare with the real screen width |

Severity:
- Critical
- High
- Medium
- Low

## 6. Technical Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-16 | Schedule: 5-day target, quality first | PRD says reduce scope before quality |
| 2026-12-16 | PostgreSQL + pgvector in WSL2 Ubuntu (port 5433) | Windows Smart App Control blocks unsigned vector.dll; security stays on; stays local and free |
| 2026-12-16 | Tailwind CSS 4 (tokens via `@theme`) | User choice |
| 2026-12-16 | Database sessions + HTTP-only cookie | Real logout; easy to revoke |
| 2026-12-16 | Next.js proxies `/api` to Express | Same origin; no CORS/cookie issues |
| 2026-12-16 | pdfjs-dist; text page preview as P0 viewer | Page-accurate citations |
| 2026-12-16 | Processing worker inside Express | No Redis/queue needed |
| 2026-12-16 | Last 4 messages sent as chat context | Follow-up questions work |
| 2026-12-16 | Package list approved (see TECH_STACK.md) | Each meets a PRD requirement |
| 2026-12-16 | node:test + supertest | Built-in, lightweight |
| 2026-12-16 | Local demo, no public deploy for MVP | Free hosts cannot run Ollama |
| 2026-12-16 | Gemini free tier answers first, Ollama fallback; embeddings always local | Better answers; vectors must come from one model. PRD §7.12 amended |
| 2026-12-16 | Prisma 7.10 (not 8.0 RC) | Use stable releases only |
| 2026-12-16 | Token-efficient prompts (k=5, 4 messages, output cap, skip LLM when nothing relevant) | Protect the Gemini free quota |
| 2026-12-19 | Vector index is written by hand in the migration and declared as a plain index in schema.prisma | Prisma cannot describe HNSW and would otherwise delete the index |
| 2026-12-19 | Prisma generator `prisma-client-js` | Generates JavaScript; the newer generator produces TypeScript |
| 2026-12-19 | Login limited per email (10 failed attempts in 15 minutes) as well as per IP | Next.js passes on an IP header that visitors can fake. Trade-off: someone can lock an account for 15 minutes on purpose |
| 2026-12-19 | Muted text color changed from #737A72 to #666D65 | The old color had 4.23:1 contrast; small text needs 4.5:1 |
| 2026-12-19 | Fonts: Instrument Sans (app) and Source Serif 4 (document text), replacing Inter | Document text is easy to tell apart from the app and from AI text |
| 2026-12-19 | Next.js request limit raised to 25 MB (`proxyClientMaxBodySize`) | The default of 10 MB would break larger PDFs. Express still enforces 20 MB |
| 2026-12-19 | Document names sorted with the `und-x-icu` collation (second migration) | Otherwise "Zebra" would come before "apple" |
| 2026-12-19 | Tests use their own database (`<name>_test`), created automatically, and run one file at a time | The background worker and the tests would otherwise take each other's documents; real data is never touched |
| 2026-12-19 | The worker pauses after every PDF page | Without it a 1,000-page PDF froze all requests for 1.3 s (now 0.1 s) |
| 2026-12-19 | Gemini model: `gemini-3.5-flash-lite` | Correct in all tries and about 1 s; the larger free models were overloaded. Can be changed in `.env` |
| 2026-12-19 | Exact search in the user's own chunks instead of the shared HNSW index | The index returned 0 of 3 chunks for a small library. The index is unused but stays (decision of the owner, 2026-12-19). Cost: saving 3,000 passages takes 7 to 10 s instead of 0.3 s |
| 2026-12-19 | An answer without a real source is shown as "not found" | Trust over fluency (PRD 2.1) |
| 2026-12-19 | Two roles (`USER`, `ADMIN`) and an admin page without any user content (PRD 7.14) | The owner needs to see how the app is doing; private documents stay private |
| 2026-12-19 | A follow-up is also searched together with the question before it, and double questions in parts (changes the earlier decision to search only with the current question) | Two of 22 test questions missed their page without it. Still 5 passages, so no extra AI tokens |
| 2026-12-19 | PDFs are read in a separate thread | One 121 KB file could freeze the server for 11 s |

Record significant approved changes to the technology stack or architecture.

## 7. Testing Status

| Area | Status | Notes |
|---|---|---|
| Frontend | Partially Tested | Login flow, landing page, sidebar, documents, page preview, chat and sources, failure cases; no sideways scroll at 375 px. No automated frontend tests |
| Backend | Partially Tested | Health, errors, security headers, uploads (wrong, fake, empty, oversized, unsafe names), ownership of every document route, failed deletion |
| Database | Tested | Unique rules, cascades, SET NULL on citations, wrong vector size, owner-filtered vector search |
| Authentication | Tested | Duplicate and simultaneous sign-ups, wrong login, logout, expired and fake sessions, other-website requests, 10-attempt lock |
| PDF Processing | Tested | Page numbers, empty pages, scanned, damaged and protected PDFs, Ollama failing halfway, missing model, retry without duplicates, interrupted work, deletion during processing |
| RAG Pipeline | Tested | Ownership, scope, invented citations, fallback cases, both AIs down, double click, deleted documents. Small evaluation with real AIs: fact, other words, follow-up, several passages, two documents, wrong assumption, not in files, hidden commands in a PDF. The full evaluation set is T10.2 |
| Security | Tested | See `TEST_REPORT.md`, section 4 |

## 8. Blockers

List anything preventing development from progressing.

Currently:
- No blockers.

## 9. Next Actions

1. Owner: read the README and push the changes to GitHub.
2. Optional: choose one of the P1 extras.

## 10. Update Rules for Claude

Whenever a task or phase changes:

- Update the relevant phase status.
- Add completed tasks.
- Update current work.
- Record new bugs and blockers.
- Record significant technical decisions.
- Update testing status.
- Add the next actions.

Never mark a task completed unless implementation and required testing have been performed.

Keep this document concise and accurate. Do not rewrite the entire file unnecessarily.