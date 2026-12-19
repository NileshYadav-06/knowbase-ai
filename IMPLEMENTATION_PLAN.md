# IMPLEMENTATION_PLAN.md — Knowbase AI

## 1. Development Objective

Build Knowbase AI as a portfolio-ready full-stack application using the approved requirements and technology stack.

The project must be developed phase by phase.

Refer to:
- `KNOWBASE_AI_PRD.md`
- `TECH_STACK.md`
- `ARCHITECTURE.md`
- `CLAUDE.md`

## 2. Development Rules

- Complete one phase before moving to the next.
- Divide large features into small tasks.
- Identify dependencies before starting implementation.
- Test each feature after implementation.
- Do not skip acceptance criteria.
- Do not introduce unapproved technologies.
- Do not sacrifice security for speed.
- Update `PROGRESS.md` after completing tasks.
- Ask for approval before major architectural changes.

## 3. Development Phases

Refined and approved on 2026-12-16 (see `ARCHITECTURE.md`). Each phase depends on the one before it. Tests are written inside each phase, not only in Phase 10. Detailed task cards (in the §4 format) are written at the start of each phase.

```mermaid
flowchart LR
    P0[0 Environment] --> P1[1 Foundation] --> P2[2 Database] --> P3[3 Auth] --> P4[4 Shell + landing]
    P4 --> P5[5 Upload + library] --> P6[6 Processing] --> P7[7 RAG + chat API] --> P8[8 Chat UI]
    P8 --> P9[9 Dashboard + settings] --> P10[10 Testing] --> P11[11 Portfolio]
```

### Phase 0 — Environment Setup

Tasks:
- T0.1 Install WSL2 with Ubuntu 24.04 (Smart App Control blocks a self-compiled pgvector on Windows).
- T0.2 Install PostgreSQL 18 and pgvector in Ubuntu from the official PostgreSQL packages, on port 5433.
- T0.3 Install Ollama; pull `nomic-embed-text` and `qwen2.5:3b`; measure speed.
- T0.4 User creates a free Gemini API key (kept private, entered by the user into `backend/.env` later).
- T0.5 Create the `knowbase` database and confirm `CREATE EXTENSION vector` works.

Completion criteria:
- `CREATE EXTENSION vector` succeeds.
- Ollama returns a 768-number embedding and a chat reply.

### Phase 1 — Project Foundation

Tasks:
- T1.1 Next.js 16 app (JavaScript, App Router, Tailwind 4) in `frontend/`.
- T1.2 Express 5 app in `backend/` with `app.js`, `server.js`, `config/env.js`.
- T1.3 Design tokens in `globals.css` via `@theme`.
- T1.4 `/api` rewrite from Next.js to Express; `GET /api/health`.
- T1.5 `AppError` + error handler + standard error format; helmet.
- T1.6 `.gitignore`, `.env.example` files, `git init`.

Completion criteria:
- Both apps run; the browser shows the health result through the proxy.
- No secrets are committed.

### Phase 2 — Database Foundation

Tasks:
- T2.1 Prisma 7 setup with the pg adapter.
- T2.2 Full schema from `ARCHITECTURE.md` §6, including `vector(768)` and the HNSW index.
- T2.3 Initial migration; `lib/prisma.js`.
- T2.4 Health check includes the database.

Completion criteria:
- Migration runs; constraints and cascades are verified with a small script.

### Phase 3 — Authentication

Tasks:
- T3.1 Register / login / logout / me endpoints with zod validation.
- T3.2 Session table logic, `requireAuth`, Origin check, auth rate limit.
- T3.3 Login and register pages; `auth-context`; Next.js `proxy.js` redirect.
- T3.4 Tests: duplicate email, bad credentials, unauthenticated access, expired session.

Completion criteria:
- PRD §7.2 acceptance criteria pass.

### Phase 4 — App Shell and Landing Page

Tasks:
- T4.1 Shared UI components (Button, TextField, Icon, Drawer, Toast, Spinner, EmptyState, ErrorState).
- T4.2 Authenticated layout: sidebar, mobile drawer, user menu with logout.
- T4.3 Landing page (PRD §7.1 sections, no fake claims).
- T4.4 Dashboard shell with empty state.

Completion criteria:
- Navigation works at mobile, tablet and desktop widths; keyboard focus is visible.

### Phase 5 — PDF Upload and Document Management

Tasks:
- T5.1 Upload endpoint: Multer, 20 MB limit, MIME + signature check, safe storage, upload rate limit.
- T5.2 List (search, status filter, sort, pagination), details, rename, delete (file + rows).
- T5.3 Upload UI (picker + drag-and-drop, progress, errors) and document library page; adds Menu, Badge and confirm dialog components.
- T5.4 Tests: non-PDF rejected, oversized rejected, other user's document returns 404.

Completion criteria:
- PRD §7.4 and §7.6 acceptance criteria pass (processing is stubbed until Phase 6).

### Phase 6 — PDF Processing and Embeddings

Tasks:
- T6.1 pdfjs page extraction + normalization → `DocumentPage`.
- T6.2 Per-page chunking (≈3,200 chars, ≈480 overlap, configurable).
- T6.3 Ollama embedding service (`search_document:` prefix, batches).
- T6.4 Worker: queue pickup, transactions, failure reasons, restart recovery.
- T6.5 Retry endpoint (conditional update, wipe old data); status polling in the UI.
- T6.6 Add the page-text preview to the document details page (the page itself exists since Phase 5).
- T6.7 Tests: page numbers are correct, empty/scanned PDF fails, retry creates no duplicate chunks.

Completion criteria:
- PRD §7.5 acceptance criteria pass.

### Phase 7 — Semantic Search, RAG and Chat API

Tasks:
- T7.1 Retrieval service (owner + ready + scope filters, threshold, deduplication).
- T7.2 RAG prompt builder (compact, injection-resistant, `[S#]` labels).
- T7.3 Answer service: Gemini via `fetch`, Ollama fallback, timeouts, output token cap.
  Note: Next.js stops forwarded requests after 30 seconds by default, but the first local answer can take longer. Raise `experimental.proxyTimeout` in `next.config.mjs`.
- T7.4 Citation validation and persistence; not-found path with no LLM call.
- T7.5 Conversation and message endpoints; automatic title; AI rate limit.
- T7.6 Tests: cross-user retrieval blocked, fabricated citation labels stripped, quota error falls back to Ollama.

Completion criteria:
- PRD §7.8 and §7.10 acceptance criteria pass.

### Phase 8 — AI Chat Workspace

Tasks:
- T8.1 Chat layout: conversation list, messages, composer, scope selector.
- T8.2 Citations: expandable excerpts, open document at the cited page.
- T8.3 Provider label per answer, copy, rename, delete, loading/error/retry states.
- T8.4 Mobile source drawer.

Completion criteria:
- PRD §7.9 acceptance criteria pass.

### Phase 9 — Dashboard Data, Settings and Account

Tasks:
- T9.1 Dashboard endpoint and real statistics.
- T9.2 Settings: profile name, cloud AI toggle with privacy notice, provider status and test.
- T9.3 Change password; delete account (files + data, reports partial failure).

Completion criteria:
- PRD §7.3 and §7.13 requirements pass.

### Phase 10 — Testing and Security

Tasks:
- T10.1 Run the full PRD §16 test plan; fix failures.
- T10.2 RAG evaluation set (PRD §8.3) with manual verification notes.
- T10.3 Security review: authorization, uploads, logging, secrets.
- T10.4 Responsive and keyboard checks.

Completion criteria:
- The PRD §17 end-to-end journey works; no critical issues remain open.

### Phase 11 — Portfolio Readiness

Tasks:
- T11.1 README with Windows setup steps and the local demo path.
- T11.2 Demo PDFs, screenshots, known limitations.
- T11.3 Interview notes on the architecture decisions.

Completion criteria:
- Another developer can run the project from the README.

### P1 extras (only after Phase 11)

Full PDF viewer with highlighting, streaming answers, regenerate, conversation search, grid/list toggle.

## 4. Task Format

Every task must contain:

- Task ID.
- Task name.
- Objective.
- Dependencies.
- Files/modules affected.
- Implementation steps.
- Acceptance criteria.
- Testing requirements.

## 5. Prioritization

Use:

- P0: Essential for the working MVP.
- P1: Important improvements.
- P2: Future enhancements.

Complete P0 tasks before spending time on P1 and P2.

## 6. Phase Completion Process

At the end of each phase:

1. Summarize completed work.
2. Run relevant tests.
3. Report test results.
4. List unresolved bugs.
5. Update `PROGRESS.md`.
6. Explain important technical concepts.
7. Request approval before proceeding to the next phase.

## 7. Scope Management

Do not add features outside the approved PRD without discussing them.

If a feature is too complex for the MVP:
- Explain why.
- Suggest a simpler implementation.
- Document what is deferred.

The priority is a functional, secure and understandable portfolio project, not maximum feature count.