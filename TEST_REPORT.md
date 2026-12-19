# TEST_REPORT.md — Knowbase AI

Phase 10, 19 December 2026. Tested on the development PC: Windows 11, Node.js 26, PostgreSQL 18 with pgvector in WSL2,
Ollama with an RTX 3050 (4 GB), Gemini free plan.

How to repeat it: `npm test` (automated tests) and `npm run evaluate` (questions to the real AIs), both in `backend/`.
Both use a separate test database.

## 1. Summary

| Area | Result |
|---|---|
| Automated backend tests | 82 of 82 pass |
| PRD journey (section 17, 16 steps) | Passes in a real browser |
| PRD test plan (section 16) | All points tested, see below |
| Answers with Gemini | 27 of 28 good |
| Answers with the local AI | 21 of 28 good |
| Accessibility check (axe-core, WCAG 2.1 A and AA) | No problems found on all 12 pages. Each was checked in at least one size: 10 at phone size, 3 at tablet size, 4 at desktop size |
| Critical security problems | 1 found and fixed (PDF bomb). None open that we know of |

There are no automated tests for the screens. They were checked in a browser by hand and with scripts.

## 2. PRD test plan

"Auto" means that an automated test repeats this check.

| PRD point | Result | How |
|---|---|---|
| Register, duplicate email, invalid input, wrong login | Pass | Auto, browser |
| Private API without login, ownership after login | Pass | Auto. A second user was refused on all 10 ways to reach data |
| Upload a valid PDF, refuse other, oversized and empty files | Pass | Auto, browser. 19.9 MB came back identical |
| Scanned PDF is unsupported, with a clear message | Pass | Auto, browser |
| Page numbers, status changes, retry without duplicates | Pass | Auto, browser |
| Delete a document, its text is gone everywhere | Pass | Auto, browser |
| Question about one page, several passages, several documents | Pass | Evaluation |
| Question without an answer, no invented sources | Pass with Gemini | Evaluation. The local AI answered 2 of 6 such questions with a source that doesn't help |
| Citations belong to real passages, page numbers are right | Pass | Auto, browser |
| Messages are saved, an old chat can be continued | Pass | Auto, browser |
| A user can't ask about documents of others | Pass | Auto |
| Ollama available and not available | Pass | Auto with a stand-in, real Ollama for "available" |
| Gemini available, limit reached, too busy, wrong key | Pass | Auto with a stand-in. "Too busy" also happened for real |
| Switching the AI does not change stored embeddings | Pass | Embeddings always come from Ollama |
| API keys never reach the browser | Pass | Auto, and a search through the built files |
| Desktop, tablet, phone | Pass | Browser, no sideways scrolling: 10 pages at 375 px, the landing, documents and admin pages at 768 px, chat, settings, login and register at 1440 px. Corrected on 2026-12-20: the dashboard was too wide on phones when a chat had a long title. Fixed, and all 12 pages now fit at 320, 375, 768, 1024 and 1280 px |
| Empty, loading, error and success states | Pass | Browser |
| Keyboard and visible focus | Pass | Browser: dashboard, document menu and windows, source panel. Not every page was gone through by keyboard |

## 3. Quality of the answers

30 questions about 3 made-up documents (15 pages). All answers are in
[backend/evaluation/RESULTS.md](backend/evaluation/RESULTS.md).

| | Before Phase 10 | Now |
|---|---|---|
| All needed pages found by the search | 20 of 22 | 21 of 22 |
| Gemini: good answers | 26 of 28 | 27 of 28 |
| Local AI: good answers | 18 of 28 | 21 of 28 |

What was improved:
- A follow-up question is now also searched together with the question before it.
- A double question is also searched in parts.
- The labels of the local AI are checked against the words of the passages.

Read by hand:
- **Gemini** invented nothing. Its one miss was a double question where the search missed a page, and it said so.
- **The local AI** gave one wrong answer (it accepted a wrong assumption in the question) and one misleading answer.
- The two unclear questions ("How long?", "Is it allowed?") got "not found" from both, which is acceptable.

This is a small test with short, clear documents that we wrote ourselves, and the improvements were made while looking at
these questions. **Don't read it as a general accuracy of 96%.**

## 4. Security review

| Check | Result |
|---|---|
| PDF bomb: a 121 KB file froze the server for 11 s and used 1.25 GB | **Fixed.** PDFs are read in their own thread with limits for time (60 s), memory (1 GB) and text. Longest freeze now 0.03 s. (This fix first broke PDF reading with `npm run dev`. Found and fixed in Phase 11, with a new test) |
| Broken requests were answered with 500 and filled the log | **Fixed.** 400, 413 or 415, and nothing in the log |
| A database error could write a password hash into the log | **Fixed.** Only the name and place of such errors are logged |
| Normal pages had no security headers | **Fixed.** No embedding in other sites, no type guessing, no software name |
| SQL in inputs, objects instead of text, extra fields like `role` | No effect |
| Text in a PDF that gives the AI orders | Ignored by both AIs, and can't fake our source tags |
| HTML in answers | Never inserted as HTML |
| Secrets in the code, the Git history and browser files | None found |
| `npm audit` | Frontend: 0. Backend: 3 warnings from one package inside Prisma's command line tool, not used for requests |

## 5. Known limits

- The local AI (3 billion parameters) is clearly weaker than Gemini. Its sources are real, so its answers can be checked.
- Gemini's free plan: Google may use and read what is sent. Users can turn Gemini off.
- Scanned PDFs are not supported. Hindi and similar scripts lose letters when they are read from a PDF.
- Login attempts are limited per account and IP address, but the IP address can be faked behind the Next.js proxy.
  For a public server, the proxy in front must set it.
- Anyone who can open the register page can create an account, and there is no storage limit per user.
  Both matter before the app is put on the internet.
- One worker reads all documents one after the other. One user with many big files makes the others wait.
