# PROGRESS.md — Knowbase AI

## 1. Project Status

**Overall Status:** In Progress

**Current Phase:** Phase 5 — PDF Upload and Document Management (not started)

**Current Task:** Phase 4 finished; waiting for approval to start Phase 5.

**Last Updated:** 2026-12-19

## 2. Phase Tracking

| Phase | Name | Status |
|---|---|---|
| 0 | Environment Setup | Completed |
| 1 | Project Foundation | Completed |
| 2 | Database Foundation | Completed |
| 3 | Authentication | Completed |
| 4 | App Shell and Landing Page | Completed |
| 5 | PDF Upload and Management | Not Started |
| 6 | PDF Processing and Embeddings | Not Started |
| 7 | Semantic Search, RAG and Chat API | Not Started |
| 8 | AI Chat Workspace | Not Started |
| 9 | Dashboard Data, Settings and Account | Not Started |
| 10 | Testing and Security | Not Started |
| 11 | Portfolio Readiness | Not Started |

Status options:
- Not Started
- In Progress
- Blocked
- Completed

## 3. Current Work

### Current Objective
Build PDF upload and the document library (Phase 5).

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
- T0.4 Gemini API key (user creates it; needed only in Phase 7).
- [x] T0.5 `knowbase` user (not superuser) and database created; vector search verified from Windows.

## 4. Completed Features

| Feature | Completion Date | Notes |
|---|---|---|
| Phase 1 foundation (Next.js 16 + Tailwind 4 tokens, Express 5, /api proxy, health check, error format) | 2026-12-16 | Verified in browser and with curl |
| Phase 2 database (8 tables, first migration, vector index, Prisma client, database status in health check) | 2026-12-19 | 9 automated tests pass (`npm test` in `backend/`) |
| Phase 3 authentication (register, login, logout, sessions, login and register pages, route protection) | 2026-12-19 | 18 automated tests pass; full flow checked in the browser on desktop and mobile. Change password and delete account come in Phase 9 |
| Phase 4 app shell and landing page (landing page with working source example, privacy page, sidebar, mobile menu, shared components) | 2026-12-19 | Checked in the browser at 375, 768 and 1280 px, with the keyboard, and with the backend stopped. Documents and chat pages are empty until Phases 5 and 8 |

Only list features that are implemented and verified.

## 5. Known Bugs and Issues

| ID | Issue | Severity | Status | Notes |
|---|---|---|---|---|
| B1 | First `next dev` after install crashed (0xC0000409, Turbopack native) | Low | Monitoring | Second start worked; restart dev server if it recurs |
| B2 | `vector.dll` blocked by Smart App Control on Windows | High | Resolved 2026-12-19 | PostgreSQL 18.7 + pgvector 1.0.0 run in WSL2 Ubuntu on port 5433 |
| B3 | WSL stops Ubuntu (and PostgreSQL) when idle | Medium | Resolved 2026-12-19 | Run `npm run db:start` in `backend/` after each Windows start; `npm run db:stop` stops it |
| B4 | `npm audit` reports 3 high warnings (one `effect` ReDoS inside the Prisma 7.10.1 command line tool) | Low | Monitoring | App code does not use it for requests; the offered fix is a downgrade to Prisma 6. Update when Prisma releases a fix |
| B5 | Footer has no Contact link until `NEXT_PUBLIC_CONTACT_EMAIL` is set in `frontend/.env.local` | Low | Open | The user decides which address may be public (PRD 7.1 asks for a contact link) |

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

Record significant approved changes to the technology stack or architecture.

## 7. Testing Status

| Area | Status | Notes |
|---|---|---|
| Frontend | Partially Tested | Login flow, landing page, sidebar, mobile menu, keyboard focus, server-down messages; no sideways scroll at 375 px. No automated frontend tests |
| Backend | Partially Tested | health 200 and 503 (database off), unknown route 404, bad JSON 400, helmet headers present |
| Database | Tested | Unique rules, cascades, SET NULL on citations, wrong vector size, owner-filtered vector search |
| Authentication | Tested | Duplicate and simultaneous sign-ups, wrong login, logout, expired and fake sessions, other-website requests, 10-attempt lock |
| PDF Processing | Not Tested | — |
| RAG Pipeline | Not Tested | — |
| Security | Not Tested | — |

## 8. Blockers

List anything preventing development from progressing.

Currently:
- No blockers.

## 9. Next Actions

1. Start Phase 5: PDF upload, safe storage, document library, rename and delete.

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