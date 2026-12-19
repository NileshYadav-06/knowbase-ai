# ARCHITECTURE.md — Knowbase AI

**Status:** Approved design (2026-12-16). Nothing here is implemented yet; `PROGRESS.md` tracks what is built and verified.

References: `KNOWBASE_AI_PRD.md`, `TECH_STACK.md`.

## 1. Overview

Users upload text-based PDFs, the backend extracts and indexes them page by page, and users ask questions that are answered from retrieved passages with page-level citations. Answers come from Gemini (free tier) with Ollama as fallback; embeddings are always local.

## 2. High-Level Architecture

```mermaid
flowchart LR
    B[Browser] -->|"same origin: /api/*"| N[Next.js frontend<br/>pages, UI, rewrites]
    N -->|proxy| E[Express API]
    subgraph Backend [Express backend]
        E --> MW[Middleware<br/>auth · validation · rate limit · errors]
        MW --> C[Controllers]
        C --> S[Services]
        W[Processing worker<br/>inside Express process]
    end
    S --> P[(Prisma)]
    W --> P
    P --> DB[(PostgreSQL + pgvector)]
    S --> FS[[Private file storage<br/>backend/storage/uploads]]
    W --> FS
    W -->|embeddings| O[Ollama :11434<br/>nomic-embed-text · qwen2.5:3b]
    S -->|query embeddings + fallback answers| O
    S -->|primary answers| G[Gemini API free tier]
```

## 3. Folder Structure

```
knowbase-ai/
├── frontend/
│   ├── next.config.mjs           # rewrites /api/* → Express
│   ├── postcss.config.mjs        # Tailwind 4 plugin
│   └── src/
│       ├── proxy.js              # redirect logged-out users (UX only; Express enforces auth)
│       ├── app/
│       │   ├── layout.jsx, globals.css   # Tailwind import + @theme design tokens
│       │   ├── page.jsx                  # landing
│       │   ├── login/  register/
│       │   └── (app)/                    # authenticated shell
│       │       ├── layout.jsx
│       │       ├── dashboard/  documents/  documents/[id]/
│       │       ├── chat/  chat/[id]/
│       │       └── settings/  settings/account/
│       ├── components/  ui/ auth/ layout/ documents/ chat/
│       └── lib/         api.js, auth-context.jsx, format.js
├── backend/
│   ├── prisma/          schema.prisma, migrations/
│   ├── storage/uploads/ # git-ignored, never served publicly
│   ├── tests/
│   └── src/
│       ├── server.js, app.js
│       ├── config/env.js
│       ├── routes/  controllers/  middleware/  schemas/
│       ├── services/    auth, document, storage, processing, pdf, chunking,
│       │                embedding, retrieval, conversation, chat, citation,
│       │                ai/{gemini,ollama,answer}.js
│       ├── jobs/processing.worker.js
│       ├── prompts/rag.prompt.js
│       └── lib/         prisma.js, errors.js
└── README.md + project docs
```

Layering: route → controller (HTTP only) → service (business logic, uses Prisma directly). No repository layer.

## 4. Frontend Architecture

- **Routing:** Next.js App Router. Public: `/`, `/login`, `/register`. Authenticated routes live under the `(app)` group, which shares the sidebar layout.
- **Auth state:** `auth-context.jsx` loads `GET /api/auth/me` once and exposes the current user. `proxy.js` (the Next.js 16 name for `middleware.js`) redirects to `/login` when no session cookie exists. This is a convenience only; real checks happen in Express.
- **API layer:** `lib/api.js` wraps `fetch` (same-origin `/api`, JSON, unified error object, redirect to login on 401).
- **State:** local component state + React context. No global state library.
- **Styling:** Tailwind 4 utilities generated from `@theme` tokens in `globals.css` (colors, radius, shadows, fonts, motion, focus ring).
- **Theme:** every color token has a light and a dark value (`light-dark()` in CSS), so pages need no extra dark classes. Without a choice the browser follows the device. A choice is stored in `localStorage` and set as `data-theme` on `<html>` by a small script before the first paint, so there is no white flash (`lib/theme.js`, `layout.jsx`).
- **Movement:** windows and side menus are native `<dialog>` elements that CSS opens and closes smoothly (`@starting-style` in `globals.css`). Only the landing page uses the Motion library. All movement is off for people who turned animations off on their device.
- **Shared UI:** `components/ui` holds Button, TextField, Icon, Logo, Drawer, Toast, Spinner, EmptyState and ErrorState. Dialog and Menu were added in Phase 5. Every page handles loading, empty, error and success states.
- **Type and evidence color:** Instrument Sans for the app, Source Serif 4 only for text that comes from a document. The yellow `evidence` color is used only to mark source text.
- **Responsive:** mobile-first. The sidebar becomes a drawer on mobile; the chat source panel becomes an expandable section.

How the chat page works:
- `NewChat` creates the chat and hands the first question to `ChatThread` through `conversations-context.jsx`, so the chat opens immediately.
- `ChatThread` keeps saved messages and one open question. After an error "Try again" first checks whether the answer was saved after all, so a question is never asked twice.
- `SourcePanel` shows the cited page with the sentence marked: next to the chat from 1024 px, in a drawer below that.
- `AnswerText` turns simple Markdown into React elements. No HTML from the AI is ever inserted.
- `GET /settings/ai` tells the browser which AI answers, for the notice above the first question.

## 5. Backend Architecture

| Module | Responsibility |
|---|---|
| `middleware/requireAuth` | Reads cookie → hashes token → loads session + user → `req.user` |
| `middleware/requireAdmin` | Runs after `requireAuth`; answers 403 unless the role in the database is `ADMIN` |
| `middleware/validate` | Validates body/query/params with zod schemas |
| `middleware/upload` | Multer: writes to `storage/temp`, 20 MB limit, first check of name and type. `services/storage` then checks the `%PDF-` signature and moves the file |
| `middleware/checkOrigin` | Rejects data-changing requests that do not come from our frontend (CSRF) |
| `middleware/rateLimits` | Separate limits for auth, upload, AI. Login is limited per IP and per email, because the IP header can be faked |
| `middleware/errorHandler` | Converts errors to the standard error format; hides internals |
| `services/auth` | Register, login, sessions, password change, account deletion |
| `services/document` | Document CRUD with ownership checks, retry, delete |
| `services/storage` | Safe file paths, save/stream/delete files |
| `services/pdf` + `chunking` | Page text extraction, normalization, per-page chunking |
| `services/embedding` | Ollama embeddings with `search_document:` / `search_query:` prefixes |
| `services/retrieval` | Scoped pgvector similarity search |
| `services/ai/answer` | Gemini first, Ollama fallback; returns text + provider + model |
| `services/chat` | RAG orchestration, citation validation, persistence |
| `jobs/processing.worker` | Picks up `processing` documents one at a time |

## 6. Database

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Document : owns
    User ||--o{ Conversation : owns
    Document ||--o{ DocumentPage : contains
    Document ||--o{ DocumentChunk : "split into"
    Document |o--o{ Conversation : "scopes (optional)"
    Conversation ||--o{ Message : contains
    Message ||--o{ MessageSource : cites
    DocumentChunk |o--o{ MessageSource : "referenced by"

    User {
        uuid id PK
        string email UK "lowercased"
        string name
        string passwordHash
        enum role "USER|ADMIN, default USER"
        datetime lastLoginAt "nullable"
        boolean cloudAiEnabled "default true"
        datetime createdAt
    }
    Session {
        uuid id PK
        string tokenHash UK
        uuid userId FK
        datetime expiresAt
    }
    Document {
        uuid id PK
        uuid userId FK
        string name
        string originalFilename
        string storageKey UK
        int sizeBytes
        int pageCount
        enum status "uploading|processing|ready|failed|deleting"
        string errorMessage
        int processingAttempts
        string embeddingModel
        datetime createdAt
    }
    DocumentPage {
        uuid id PK
        uuid documentId FK
        int pageNumber
        text text
    }
    DocumentChunk {
        uuid id PK
        uuid documentId FK
        int chunkIndex
        int pageNumber
        text content
        vector embedding "vector(768)"
    }
    Conversation {
        uuid id PK
        uuid userId FK
        string title
        enum scopeType "DOCUMENT|ALL"
        uuid documentId FK "nullable"
        datetime updatedAt
    }
    Message {
        uuid id PK
        uuid conversationId FK
        enum role "USER|ASSISTANT"
        text content
        string provider "gemini|ollama|none"
        string model
        datetime createdAt
    }
    MessageSource {
        uuid id PK
        uuid messageId FK
        uuid chunkId FK "nullable, SET NULL"
        string label "S1..Sn"
        int rank
        float similarity
    }
```

Rules:
- All user-owned tables cascade from `User`. Pages and chunks cascade from `Document`; messages and sources cascade from `Conversation`.
- `Conversation.documentId` uses SET NULL. A conversation whose scoped document was deleted becomes read-only.
- `MessageSource.chunkId` uses SET NULL. Excerpts are read live from the chunk, so deleted content never appears through old citations ("Source no longer available").
- Unique constraints: `User.email`, `Session.tokenHash`, `Document.storageKey`, `(documentId, pageNumber)`, `(documentId, chunkIndex)`, `(messageId, label)`.
- Indexes: Document `(userId, createdAt)` and `(userId, status)`; Conversation `(userId, updatedAt)`; Message `(conversationId, createdAt)`; HNSW `vector_cosine_ops` on `embedding`.

## 7. API

Base path `/api`. All routes except auth/register/login and health require a session. Every resource query filters by `req.user.id`. Another user's resource returns **404**, so its existence is not revealed.

| Method | URL | Purpose |
|---|---|---|
| GET | `/health` | Backend, database and Ollama status |
| POST | `/auth/register` | Create account + session |
| POST | `/auth/login` | Create session |
| POST | `/auth/logout` | Delete session |
| GET | `/auth/me` | Current user |
| PATCH | `/users/me` | Update name, cloud AI preference |
| POST | `/users/me/password` | Change password (requires current password) |
| DELETE | `/users/me` | Delete account and all data (requires password) |
| GET | `/dashboard` | Counts, storage used, recent items |
| GET | `/documents` | List (query: `search`, `status`, `sort`, `page`) |
| POST | `/documents` | Upload PDF (multipart) → 202 `processing` |
| GET | `/documents/:id` | Details |
| PATCH | `/documents/:id` | Rename |
| DELETE | `/documents/:id` | Delete file + data |
| POST | `/documents/:id/retry` | Retry failed processing |
| GET | `/documents/:id/pages/:pageNumber` | Page text preview |
| GET | `/documents/:id/file` | Stream original PDF (owner only) |
| GET | `/conversations` | List by `updatedAt` desc |
| POST | `/conversations` | Create `{ scopeType, documentId? }` |
| GET | `/conversations/:id` | Conversation + messages + sources |
| PATCH | `/conversations/:id` | Rename |
| DELETE | `/conversations/:id` | Delete with messages |
| POST | `/conversations/:id/messages` | Ask a question → answer + citations |
| GET | `/settings/ai` | Provider status (Gemini configured? Ollama reachable?) |
| GET | `/admin/status` | Database, Ollama and Gemini status (admin only) |
| GET | `/admin/overview` | Usage numbers without any content (admin only) |
| GET | `/admin/accounts` | Accounts with last login, login state and counts (admin only) |
| GET | `/settings/ai/status` | Really checks Ollama and Gemini (limited to 60 checks in 15 minutes) |

Success response: the resource JSON. Error response (all endpoints):

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Readable message", "fields": { "email": "Invalid email" } } }
```

Status codes: 400 validation, 401 not logged in, 404 not found/not owned, 409 conflict (duplicate email, document not ready), 413 file too large, 415 not a PDF, 429 rate limited, 503 AI unavailable, 500 unexpected.

## 8. Document Processing

```mermaid
stateDiagram-v2
    [*] --> uploading: browser sends file
    uploading --> processing: validated, saved, record created (202)
    processing --> ready: pages + chunks + embeddings saved
    processing --> failed: no text / parse error / Ollama down
    failed --> processing: retry (old pages/chunks deleted first)
    ready --> deleting
    failed --> deleting
    deleting --> [*]: file + rows removed
```

1. Multer writes the file to a temp location. The server checks size, MIME type and the `%PDF-` signature, then moves it to `storage/uploads/<userId>/<uuid>.pdf`.
2. A `Document` row is created with status `processing`.
3. The worker starts a separate thread (`jobs/readPdf.thread.js`) that extracts the text with pdfjs page by page. The thread is stopped after 60 seconds or 1 GB of memory, so a malicious PDF can't freeze the server. It also gets no environment variables, so it can't see passwords or keys. Whitespace is normalized and pages are saved to `DocumentPage`.
4. If there is no readable text in the whole file, the document is marked `failed` ("scanned or empty PDFs are not supported").
5. Each page is split into chunks of about 3,200 characters with about 480 characters of overlap, preferably after a paragraph or sentence. Chunks never cross pages.
6. Chunks are embedded through Ollama in batches of 16 and inserted batch by batch.
7. In one transaction: status → `ready`, `pageCount` set.

Safety:
- Retrieval only searches `ready` documents, so partial data is never searchable.
- Retry uses a conditional update (`failed → processing`) so duplicate clicks do nothing. It deletes old pages and chunks before reprocessing.
- The `processing` status in the database is the queue. After a restart the worker finds unfinished documents there and starts them again, at most 3 times.
- Logs contain document IDs and error types, never document text.

## 9. RAG

```mermaid
flowchart TD
    A[POST /conversations/:id/messages] --> B{Logged in AND owns conversation?}
    B -- no --> X1[404]
    B -- yes --> C[Validate question, save user message]
    C --> D[Resolve scope from DB: user's ready docs or scoped doc]
    D --> E[Embed 'search_query: ' + question via Ollama]
    E --> F["pgvector cosine search, filtered by owner + ready + scope, top k=5"]
    F --> G[Drop below relevance threshold, remove duplicates]
    G --> H{Relevant chunks?}
    H -- no --> NA[Save honest 'not found' reply, no citations, no LLM call]
    H -- yes --> I[Build compact prompt: rules + sources S1..S5 + last 4 messages + question]
    I --> J{Cloud enabled and Gemini key set?}
    J -- yes --> K[Gemini]
    J -- no --> L[Ollama qwen2.5:3b]
    K -- "429 / timeout / 5xx" --> L
    K --> M
    L -- unavailable --> X2[503 retry guidance, question kept]
    L --> M["Keep only [S#] labels that were retrieved; strip others"]
    M --> N[Transaction: save answer + sources + provider]
    N --> O[Return answer + citations]
```

How the parts work (verified in Phase 7):
- **Search:** first selects the chunks the user may search, then compares all of them exactly. The shared HNSW index is not used, because it picks the closest chunks of all users first: in a test a small library found 0 of 3 chunks. The exact search took about 0.1 s with 10,000 chunks. A follow-up is also searched together with the question before it, and a double question in parts. The results take turns until there are 5 passages.
- **Two answer styles:** Gemini writes `[S1]` labels into its text. The small local model fills in a JSON form (`answer`, `sources`), which was clearly more reliable. Its labels are then corrected: every sentence gets the passage that contains most of its words.
- **Citations:** invented labels are removed and the rest is numbered in reading order. An answer without any real source is replaced by the "not found" reply.
- **Excerpts:** the sentence of the chunk that shares the most words with the statement. It is worked out when a chat is opened, never stored.
- **Trying again:** sending the same unanswered question again does not save it twice. A second question during an answer gets 409.

Token efficiency (protects the Gemini free quota):
- Skip the LLM entirely when no chunk passes the relevance threshold.
- Send at most k chunks (start: 5) and the last 4 messages, trimmed.
- Cap output tokens (start: 800) and use low temperature.
- Ollama's context window is set explicitly (`num_ctx` 8192) so the context is not silently cut off.

Prompt safety:
- Sources go inside `<source id="S1" document="…" page="…">` blocks marked as untrusted data. The rules say to ignore instructions found inside sources and to answer "I couldn't find enough information in the selected documents" when the evidence is insufficient.
- The model only sees `S1..Sn` labels, never database IDs. The backend maps labels to chunks and drops unknown labels.

## 10. Authentication and Authorization

- **Register:** validate input → lowercase email → check it is unique → bcrypt hash (cost 12) → create user and session → set cookie.
- **Login:** look up the email → compare hashes → the same generic error for an unknown email or a wrong password.
- **Session:** a 32-byte random token goes in the cookie; its SHA-256 hash is stored in the database with `expiresAt` (7 days). `requireAuth` rejects missing, unknown or expired sessions.
- **Logout:** delete the session row and clear the cookie.
- **Password change:** requires the current password; all other sessions are deleted.
- **Account deletion:** requires the current password. Files are deleted first, then the database rows. If a file can't be deleted, the account and that document stay, the user is told how many are left, and can try again.
- **Guessing the current password** in these two forms is limited to 10 wrong tries in 15 minutes per user.
- **Ownership:** every service query includes `userId: req.user.id`. Client-supplied user IDs are never used.
- **Admin role:** set only with `npm run make-admin` on the server. Admins see counts and account details. The ownership checks apply to them too, so they can't open other people's documents or chats.

## 11. File Storage

- Local folder `backend/storage/uploads/<userId>/<uuid>.pdf`, git-ignored and outside any public folder.
- File names are random UUIDs. The original filename is stored only as metadata.
- Files are served only through `GET /documents/:id/file` after an ownership check.
- Delete: status → `deleting` → delete the file → delete the database rows. If file deletion fails, the document returns to its previous status with an error message, and the user is told the deletion did not complete.
- Future: cloud object storage. Free hosting has no persistent disk.

## 12. Security

- Input validation with zod on every route. Prisma for parameterized queries; raw vector SQL only through tagged templates.
- Upload: server-side size limit, MIME + signature check, safe names.
- Rate limits: auth (strict), upload, AI messages.
- `helmet` headers. CORS is unnecessary because of the same-origin proxy, so Express rejects cross-origin requests with an Origin check. The pages of Next.js get their own security headers in `next.config.mjs`.
- Secrets live only in `backend/.env`. The Gemini key never reaches the browser.
- Cross-user isolation through owner-filtered queries; tests try to access another user's resources.
- Prompt-injection handling as described in §9.

## 13. Error Handling and Logging

- One error class (`AppError` with status + code) and one Express error handler. Unknown errors become 500 "Something went wrong" and the details are logged on the server only.
- AI errors are mapped to clear messages: Gemini quota → falls back silently and the answer is labeled "local model"; Ollama down → 503 "Local AI is not running".
- Logging uses `console` with a short context (route, user id, document id, error code). Passwords, tokens, cookies, document text and full prompts are never logged.

## 14. Architecture Decision Records

| # | Decision | Reason | Alternatives | Trade-off |
|---|---|---|---|---|
| 1 | Next.js proxies `/api` to Express | Same origin: simple cookies, no CORS | CORS + cross-site cookies | Extra hop through Next.js |
| 2 | Database sessions, not JWT | Real logout, easy to revoke | JWT in cookie | One database lookup per request |
| 3 | Gemini first, Ollama fallback for answers | Better answer quality; works offline/out of quota | Ollama only | Retrieved passages are sent to Google when cloud is on |
| 4 | Embeddings always local | Vectors from different models are incompatible | Cloud embeddings | Ollama must be running |
| 5 | Chunks never cross pages | Exact page citations | Cross-page chunks | Some small chunks |
| 6 | Worker inside Express process | No Redis/queue to install | BullMQ + Redis | One process does both jobs |
| 7 | pdfjs-dist | Page-by-page text, maintained by Mozilla | pdf-parse | Larger package |
| 8 | Tailwind 4 with `@theme` tokens | User choice; tokens stay as CSS variables | CSS Modules | Utility classes in JSX |
| 9 | PostgreSQL + pgvector inside WSL2 (port 5433) | Smart App Control blocks unsigned self-compiled vector.dll; Linux packages run in the WSL VM. Keeps the setup local and free | Windows build (blocked), Neon cloud, Docker | WSL must be running when the app runs |
| 10 | Local demo, no public deploy | Free hosts cannot run Ollama | Paid hosting | Demo needs a local setup |

## 15. Maintenance

Update this document whenever an approved architectural change is made. Do not describe features as implemented until they exist and are verified.
