# Knowbase AI

**Ask your PDFs. Check every answer.**

Knowbase AI answers questions from the PDFs you upload. Every answer comes with numbered sources. Click one, and the
page opens next to the chat with the exact sentence highlighted.

![An answer in the chat with its source page open next to it, the supporting sentence is highlighted](docs/screenshots/chat.png)

AI chatbots often sound right when they are wrong. Here the AI may only use passages from your own documents, the
server checks every source it names, and if the answer isn't in your files, the app says so.

## What it can do

- **Upload PDFs** up to 20 MB. A background worker reads them page by page.
- **Search by meaning.** "How many holidays do I get?" finds the page about *paid leave*.
- **Ask one document or all of them**, with follow-up questions and a saved chat history.
- **Check the sources.** Page numbers come from the PDF, never from the AI. Invented sources are removed.
- **Choose your AI.** Google Gemini's free plan, with a local model as backup. Or only the local model, and then nothing
  leaves your computer.
- **Private accounts.** Every document and chat belongs to one user, and the server checks this on every request.
- **Light and dark theme.** It follows your device, or you choose one yourself.
- **Admin page** with system status and usage numbers, but without anyone's content.

| Light | Dark |
|---|---|
| ![Landing page in the light theme](docs/screenshots/landing.png) | ![Landing page in the dark theme](docs/screenshots/landing-dark.png) |

| Dashboard | Documents |
|---|---|
| ![Dashboard with numbers, recent documents and recent chats](docs/screenshots/dashboard.png) | ![Document library with upload area, search and status](docs/screenshots/documents.png) |

<p>
  <img src="docs/screenshots/phone-chat.png" alt="The chat on a phone" width="260">
  <img src="docs/screenshots/phone-source.png" alt="A highlighted source on a phone" width="260">
</p>

## How it works

```mermaid
flowchart LR
    B[Browser] --> N[Next.js] -->|/api| E[Express]
    E --> DB[(PostgreSQL + pgvector)]
    E --> F[[Private PDF files]]
    E -->|embeddings, backup answers| O[Ollama on this computer]
    E -->|answers, if allowed| G[Google Gemini]
```

**When you upload a PDF**, a worker reads its text in a separate thread, cuts each page into overlapping chunks, and asks
Ollama for an embedding of every chunk: 768 numbers that describe its meaning. Then the document is ready.

**When you ask a question** (retrieval-augmented generation, RAG):

1. The question becomes an embedding too, and PostgreSQL finds your five closest chunks.
2. Gemini gets only these chunks and the question, and must name a source for each statement. If it is busy or its free
   limit is reached, the local model answers.
3. The server compares the named sources with the chunks it really sent. Anything else is removed, and an answer without
   a real source becomes "I couldn't find enough information".

More details and the reasons behind the decisions: [ARCHITECTURE.md](ARCHITECTURE.md).

## Built with

Next.js 16, React 19, Tailwind CSS 4, Motion, Node.js, Express 5, PostgreSQL 18 with pgvector, Prisma 7, Ollama
(`nomic-embed-text`, `qwen2.5:3b`) and Google Gemini. JavaScript everywhere, no paid services.

## Run it on your computer

The app is made to run locally, because free hosting can't run Ollama. These steps are for **Windows 11**. You need about
10 GB of free space. A graphics card with 4 GB makes the local AI fast, but is not required.

### 1. Install the tools

- [Node.js](https://nodejs.org) 22.18 or newer (developed with version 26) and [Git](https://git-scm.com)
- [Ollama](https://ollama.com/download), then download the two models:

  ```powershell
  ollama pull nomic-embed-text
  ollama pull qwen2.5:3b
  ```

- Ubuntu in WSL, for the database. Run this as administrator and restart the computer if you are asked to:

  ```powershell
  wsl --install -d Ubuntu-24.04
  ```

<details>
<summary>Why is the database in WSL?</summary>

There is no official ready-made pgvector for Windows, and Windows Smart App Control blocks a version you compile yourself.
On macOS or Linux, install PostgreSQL and pgvector directly, let PostgreSQL listen on port 5433 (or change the port in
`.env`), and skip `npm run db:start`.
</details>

### 2. Set up the database

Open **Ubuntu** and run these commands. They install PostgreSQL with pgvector from the official PostgreSQL packages and let
it listen on port 5433:

```bash
sudo apt update && sudo apt install -y postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y
sudo apt install -y postgresql-18 postgresql-18-pgvector
sudo sed -i 's/^port = .*/port = 5433/' /etc/postgresql/18/main/postgresql.conf
sudo systemctl restart postgresql@18-main
```

Then open the database:

```bash
sudo -u postgres psql -p 5433 -d template1
```

Paste these lines, with a password of your own. Use only letters and numbers, because it becomes part of a web address:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE ROLE knowbase LOGIN CREATEDB PASSWORD 'your-password';
CREATE DATABASE knowbase OWNER knowbase;
\q
```

### 3. Set up the app

```powershell
git clone https://github.com/NileshYadav-06/knowbase-ai.git
cd knowbase-ai
Copy-Item backend/.env.example backend/.env
npm --prefix backend install
npm --prefix frontend install
```

If PowerShell says that *running scripts is disabled*, write `npm.cmd` instead of `npm` in every command. You don't need to
change any Windows security setting.

Open `backend/.env` and put your database password into `DATABASE_URL`. For better answers, add a free
[Gemini key](https://aistudio.google.com/apikey) as `GEMINI_API_KEY`. Without one, the local AI writes all answers.

Then create the tables:

```powershell
npm --prefix backend run db:start
npm --prefix backend run setup
```

### 4. Start it

You need two terminals:

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend run dev
```

Open [localhost:3000](http://localhost:3000) and create an account. The app never sends emails, so any address works.

**After restarting Windows,** run `npm --prefix backend run db:start` first. WSL doesn't start by itself.

## Try it in three minutes

1. Upload the three made-up PDFs from the [demo](demo) folder and wait until they are **Ready**.
2. Start a chat with all documents and ask: *How many holidays do I get, and can I keep unused days?*
3. Click the number in the answer to see the sentence it is based on.
4. Ask a follow-up: *And what if I am ill?*
5. Ask something that isn't in the files: *How much does the coffee machine cost?* The app says that it doesn't know.

## Useful commands

Run them with `npm --prefix backend run <command>`.

| Command | What it does |
|---|---|
| `db:start`, `db:stop` | Starts or stops Ubuntu with the database |
| `test` | Runs the automated tests in a separate test database |
| `evaluate` | Asks 30 questions to the real AIs and writes [RESULTS.md](backend/evaluation/RESULTS.md) |
| `make-admin -- you@example.com` | Gives an account the admin role (`--remove` takes it away) |
| `set-password -- you@example.com` | Sets a new password for someone who forgot theirs |

All settings are explained in [backend/.env.example](backend/.env.example).

## How well does it work?

- **82 automated tests** cover accounts, ownership, uploads, processing, search, sources and failures.
- In a small evaluation of our own, with 28 scored questions about the three demo documents, **27 answers with Gemini** and
  **21 with the local AI** were good. These are short, clear documents, so it says little about others.
- A security review found and fixed a small malicious PDF that could freeze the server.

Everything is in [TEST_REPORT.md](TEST_REPORT.md).

## Limits

- Only PDFs with selectable text. Scanned pages are not supported, and scripts like Hindi lose letters.
- The local AI is clearly weaker than Gemini, and its first answer after a break can take about a minute.
- **Privacy:** on Gemini's free plan, Google may use and read what is sent. Choose "Only the local AI" in the settings for
  private documents.
- Not ready for the public internet: there is no email confirmation and no storage limit per user.

## Project structure

```
frontend/src/app          Pages (the folder name is the web address)
frontend/src/components   Parts of pages, grouped by topic
backend/src/routes        Addresses of the API, then middleware and controllers
backend/src/services      The actual work: documents, search, AI, citations
backend/src/jobs          Background worker that reads the PDFs
backend/prisma            Database design and migrations
backend/tests             Automated tests
backend/evaluation        Questions for measuring the answers
demo                      Three PDFs to try out
```

More documents: [requirements](KNOWBASE_AI_PRD.md), [technology](TECH_STACK.md), [plan](IMPLEMENTATION_PLAN.md) and
[progress](PROGRESS.md).
