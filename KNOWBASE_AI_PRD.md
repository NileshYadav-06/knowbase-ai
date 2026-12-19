# Knowbase AI --- Product Requirements Document (PRD)

**Document status:** Product baseline for MVP\
**Version:** 1.0\
**Product:** Knowbase AI\
**Document owner:** Product Management\
**Primary audience:** Product, design, engineering, QA, and AI
implementation\
**Target release:** 15-day portfolio MVP\
**Last updated:** 16 December 2026

------------------------------------------------------------------------

## 1. Executive Summary

Knowbase AI is a personal AI-powered knowledge workspace that enables
users to upload PDF documents, ask natural-language questions about
their contents, and receive answers grounded in those documents with
verifiable source citations.

The product addresses a common problem: important information is
distributed across long documents, and finding, understanding, and
validating that information takes time. General-purpose chatbots may
also produce unsupported answers or fail to show where a claim
originated.

Knowbase AI combines document organization, retrieval-augmented
generation (RAG), conversational history, and source verification in one
focused application.

The MVP will support multiple independent user accounts. Each user can
manage a private document library and conversations. The product will
support local AI through Ollama and an optional cloud AI provider with
an eligible free tier. No paid API or paid service may be required for
the core product to function.

**Product promise:** Ask questions about your documents and get useful
answers you can verify.

## 2. Product Vision

Become a simple, trustworthy workspace for understanding personal
documents through AI.

The product should make document knowledge accessible without requiring
users to understand embeddings, vector databases, chunking, or prompt
engineering.

### 2.1 Product principles

1.  **Trust over fluency:** An answer that admits uncertainty is better
    than a confident unsupported answer.
2.  **Evidence over invention:** Document-grounded claims must link to
    actual retrieved sources.
3.  **Simplicity over feature volume:** The primary workflow must remain
    easy to understand.
4.  **Privacy by default:** Users must only access their own data.
5.  **Understandable engineering:** The implementation must remain
    maintainable and explainable.
6.  **Free-first operation:** The MVP must not depend on paid APIs or
    paid infrastructure.

## 3. Problem Statement

Users regularly need to extract information from PDFs such as study
materials, technical documentation, reports, manuals, and research
papers.

Current workflows create several problems:

-   Searching long PDFs manually is slow.
-   Keyword search does not always match the user's intent.
-   Copying content into a chatbot is repetitive.
-   Generic AI answers may not be grounded in the uploaded source.
-   Users cannot easily verify where an answer came from.
-   Previous questions and answers are difficult to organize and
    revisit.

Knowbase AI addresses these problems through a private document library
and source-grounded conversational interface.

## 4. Goals, Non-Goals, and Success Measures

### 4.1 MVP goals

-   Allow a user to register, authenticate, and manage a private
    workspace.
-   Allow PDF upload, processing, viewing, and deletion.
-   Extract text while preserving page-level source metadata.
-   Generate and store document embeddings.
-   Retrieve relevant document chunks for a user's question.
-   Generate answers using retrieved context.
-   Display verifiable document and page citations.
-   Persist conversations and message history.
-   Support local Ollama for embeddings and answer generation.
-   Provide an optional cloud answer-generation provider when free
    access is available.
-   Deliver a polished, responsive user experience.
-   Provide documentation and a repeatable demo flow.

### 4.2 Non-goals for the first release

The following are explicitly excluded from the MVP:

-   OCR for scanned or image-only PDFs.
-   DOCX, PPTX, spreadsheet, EPUB, and image ingestion.
-   Website URL crawling.
-   YouTube transcript ingestion.
-   Team workspaces and shared documents.
-   Public document sharing.
-   Real-time collaborative editing.
-   Subscription plans, billing, and payments.
-   Enterprise SSO.
-   Native mobile applications.
-   Advanced analytics and admin dashboards. (Amended 2026-12-19: a small
    read-only admin page is included, see 7.14.)
-   Fine-tuning or training custom models.
-   Guaranteed support for very large documents or unlimited storage.

These items may be considered after the MVP is stable.

### 4.3 Success measures

The MVP will be evaluated against observable product outcomes:

  -----------------------------------------------------------------------
  Measure                             MVP success condition
  ----------------------------------- -----------------------------------
  Registration                        A new user can create and access an
                                      account

  Upload                              A valid text-based PDF can be
                                      uploaded

  Processing                          A supported PDF reaches `ready` or
                                      a clear failure state

  Retrieval                           Relevant chunks can be retrieved
                                      with document and page metadata

  Answer quality                      Answers use retrieved context and
                                      avoid unsupported claims

  Citations                           Each displayed citation maps to an
                                      actual source chunk and page

  Persistence                         Documents and conversations remain
                                      after a new login

  Isolation                           A user cannot access another user's
                                      resources

  Recovery                            Failed document processing can be
                                      retried safely

  Usability                           The main workflow works on desktop
                                      and mobile

  Cost                                No paid API or service is mandatory
  -----------------------------------------------------------------------

Do not invent performance or accuracy percentages before a
representative evaluation dataset exists. Establish baseline
measurements during QA.

## 5. Target Users and Personas

### 5.1 Students

**Need:** Understand course notes, textbooks, and study PDFs.

**Typical task:** Upload lecture notes and ask for explanations,
definitions, or comparisons.

### 5.2 Developers

**Need:** Navigate technical documentation and understand unfamiliar
concepts.

**Typical task:** Upload API or framework documentation and ask how a
feature works.

### 5.3 Researchers

**Need:** Locate and compare information across papers and reports.

**Typical task:** Ask questions across multiple uploaded research PDFs
and inspect supporting passages.

### 5.4 Professionals

**Need:** Find decisions, recommendations, and details in reports or
manuals.

**Typical task:** Ask a question about one report and verify the cited
page.

## 6. Product Scope and Information Architecture

### 6.1 Public routes

  Route         Purpose                Access
  ------------- ---------------------- --------
  `/`           Product landing page   Public
  `/login`      Sign in                Public
  `/register`   Create account         Public

### 6.2 Authenticated routes

  Route                 Purpose
  --------------------- -------------------------------
  `/dashboard`          Workspace overview
  `/documents`          Document library
  `/documents/[id]`     Document details and preview
  `/chat`               Start a new conversation
  `/chat/[id]`          Existing conversation
  `/settings`           Profile and AI preferences
  `/settings/account`   Password and account deletion

All authenticated routes and corresponding APIs must enforce server-side
authentication and resource-level authorization. Hiding links in the
frontend is not authorization.

### 6.3 Primary navigation

The authenticated application should provide:

-   Dashboard
-   Documents
-   New chat
-   Conversation history
-   Settings
-   User profile and logout

The navigation should be consistent across authenticated pages and adapt
appropriately to mobile screens.

## 7. Functional Requirements

Priority definitions:

-   **P0 --- Must have:** Required for the MVP's core workflow.
-   **P1 --- Should have:** Important, but may be deferred if the
    schedule is at risk.
-   **P2 --- Later:** Explicitly outside the first release.

### 7.1 Public landing page

**Priority:** P0

The landing page must communicate the product's value and lead visitors
to registration or login.

Required sections:

1.  Navigation with logo, product sections, sign-in, and get-started
    actions.
2.  Hero with a clear headline, supporting description, and primary CTA.
3.  Product preview showing the document-to-answer experience.
4.  Feature explanation covering document understanding, grounded
    answers, and citations.
5.  A short "How it works" sequence: Upload, Ask, Verify.
6.  Relevant use cases.
7.  FAQ.
8.  Footer with privacy and contact links.

Requirements:

-   All navigation and CTA actions must work.
-   Do not display fabricated customer counts, testimonials, ratings, or
    unsupported claims.
-   Layout must be responsive.
-   Product screenshots or previews must reflect real or clearly
    identified illustrative UI.

**Acceptance criteria**

-   A visitor can navigate to registration and login.
-   Internal section links work.
-   The page remains usable at mobile, tablet, and desktop widths.

### 7.2 Authentication and account lifecycle

**Priority:** P0

Required capabilities:

-   Register with full name, email, password, and password confirmation.
-   Log in with email and password.
-   Log out.
-   Persist authentication across refreshes.
-   Protect private pages and APIs.
-   Display useful validation and authentication errors.
-   Change password.
-   Delete account and associated user data.

Business rules:

-   Email must be normalized and unique.
-   Passwords must be securely hashed.
-   Passwords and secrets must never be returned in API responses or
    logged.
-   Authentication must use a secure session strategy. Prefer HTTP-only
    cookies with appropriate `Secure` and `SameSite` settings in
    production.
-   State-changing requests must be protected against applicable CSRF
    risks.
-   Logout must invalidate the active session or token according to the
    chosen auth design.
-   Account deletion must follow the data-deletion requirements in this
    PRD.

**Acceptance criteria**

-   Duplicate registration is rejected.
-   Invalid credentials are rejected with a non-revealing error.
-   Unauthenticated API requests cannot access protected resources.
-   Refreshing an authenticated page does not unexpectedly log the user
    out.
-   A logged-in user cannot access another user's data by changing an ID
    in a URL or API request.

### 7.3 Dashboard

**Priority:** P0

The dashboard is the user's home after authentication.

Required content:

-   Personalized welcome.
-   Total document count.
-   Ready document count.
-   Conversation count.
-   Storage usage where it can be measured accurately.
-   Recent documents.
-   Recent conversations.
-   Quick actions to upload a PDF and start a chat.
-   Processing activity or status visibility.

Empty state:

-   Explain how to upload the first PDF.
-   Provide a clear upload action.
-   Do not show fake statistics or sample activity as if it were real
    user data.

**Acceptance criteria**

-   Statistics are derived from the authenticated user's actual records.
-   Recent items link to the correct resource.
-   Empty, loading, and error states are provided.

### 7.4 Document upload

**Priority:** P0

The first release supports PDF files only.

Upload methods:

-   File picker.
-   Drag-and-drop.

Initial product limit:

-   Maximum file size: 20 MB per PDF, subject to the selected storage
    provider and deployment limits.
-   Enforce the limit on the server, not only in the browser.

Validation:

-   Check extension and MIME type, but do not rely on either alone.
-   Validate the file signature/content as appropriate.
-   Reject empty or invalid files.
-   Generate safe storage names; never use an untrusted filename as a
    filesystem path.
-   Apply per-user limits if required to protect free-tier resources.
-   Handle duplicate uploads intentionally. The MVP may permit separate
    uploads with the same filename; do not silently overwrite a previous
    document.

Upload UI must show:

-   Selected filename.
-   File size.
-   Upload progress when available.
-   Validation feedback.
-   Processing state after upload.

**Acceptance criteria**

-   Valid PDF upload creates a document record.
-   Invalid file types and oversized files are rejected.
-   Failed uploads do not create misleading `ready` records.
-   The user receives actionable error feedback.

### 7.5 Document processing and lifecycle

**Priority:** P0

Document status values:

-   `uploading`
-   `processing`
-   `ready`
-   `failed`
-   `deleting`

Required processing sequence:

1.  Store the uploaded file in configured storage.
2.  Create or update document metadata.
3.  Extract text from the PDF.
4.  Preserve page boundaries and page numbers.
5.  Normalize unnecessary whitespace without damaging meaning.
6.  Split extracted text into chunks.
7.  Generate an embedding for each chunk.
8.  Store chunk text, vector, page metadata, and ownership association.
9.  Mark the document `ready` only after all required indexing steps
    succeed.

Initial tuning values:

  Parameter                              Initial value
  ------------------------- --------------------------
  Chunk size                  Approximately 800 tokens
  Chunk overlap               Approximately 120 tokens
  Embedding model                   `nomic-embed-text`
  Embedding dimensions                             768
  Initial retrieval count                  5--8 chunks

These values must be configurable and validated through testing. Do not
assume they are universally optimal.

Processing requirements:

-   Empty or textless PDFs must fail with a clear reason.
-   Image-only/scanned PDFs are unsupported in the MVP and must not be
    marked ready.
-   Processing errors must be logged without logging sensitive document
    contents.
-   A failed document must be retryable.
-   Retrying must not create duplicate active chunks.
-   Processing must be safe against duplicate requests and partial
    failures.
-   A document must not become searchable until its indexing operation
    is complete.
-   If processing fails after partial writes, clean up or safely replace
    partial indexing data.

**Acceptance criteria**

-   A text-based PDF can reach `ready`.
-   Page numbers are retained for all chunks.
-   A failed document displays a useful status and retry action.
-   Retrying does not create duplicate search results.
-   A document in a non-ready state cannot be used for normal retrieval.

### 7.6 Document library

**Priority:** P0

The library must display all documents owned by the authenticated user.

Each item should show:

-   Document name.
-   PDF type.
-   File size.
-   Page count when available.
-   Upload date.
-   Processing status.
-   Actions menu.

Required actions:

-   Open document.
-   Rename document.
-   Delete document.
-   Start a chat scoped to the document.

Search and organization:

-   Search by document name.
-   Filter by processing status.
-   Sort newest/oldest.
-   Sort alphabetically.
-   Grid/list presentation may be P1 if time is constrained.

Deletion rules:

-   Confirm destructive deletion.
-   Remove or invalidate the stored file.
-   Remove associated chunks and vector records.
-   Ensure old citations cannot expose deleted content.
-   Handle storage deletion failures without falsely reporting complete
    deletion.

**Acceptance criteria**

-   Only the current user's documents are listed.
-   Search, filtering, and sorting return correct results.
-   Deleting a document makes its content unavailable to retrieval.

### 7.7 Document details and preview

**Priority:** P0 for basic details; P1 for enhanced preview

Display:

-   Document name.
-   File metadata.
-   Page count when available.
-   Upload date.
-   Processing status.
-   Error information if processing failed.
-   Start chat action.
-   Delete action.

The user must be able to inspect source content. A PDF viewer is
preferred where it can be implemented reliably without paid services. A
page-based extracted-text preview is an acceptable MVP fallback.

The interface should support opening a cited page or source excerpt.
Highlighting the exact passage is P1; accurate document and page
navigation is P0.

**Acceptance criteria**

-   Document details match stored metadata.
-   The user can start a chat scoped to the document.
-   A citation can navigate to the correct document and page or
    page-based text preview.

### 7.8 Retrieval-augmented generation (RAG)

**Priority:** P0

RAG is the core intelligence capability.

At query time:

1.  Validate the user's question and conversation access.
2.  Determine the permitted document scope.
3.  Generate a query embedding using the same embedding model and
    dimensions used for document indexing.
4.  Search relevant chunks using vector similarity.
5.  Restrict retrieval to the authenticated user's permitted documents
    and, when selected, the chosen document.
6.  Retrieve the configured number of relevant chunks.
7.  Pass the question and retrieved context to the answer-generation
    provider.
8.  Require the model to distinguish supported information from missing
    information.
9.  Validate that returned citations refer to retrieved source records.
10. Persist the answer and its source associations.

Initial retrieval count: 5--8 chunks. This is a configurable starting
point, not a guaranteed optimum.

Retrieval requirements:

-   Never retrieve across users.
-   Respect selected-document scope.
-   Exclude documents that are not `ready`.
-   Preserve document ID, document name, page number, chunk ID, and
    excerpt.
-   Avoid duplicate or highly repetitive chunks where practical.
-   Do not expose raw internal vector data to the client.
-   Handle no-result and low-relevance cases.

**No-answer behavior**

If no sufficiently relevant evidence is retrieved, the assistant must
say that it could not find enough information in the selected documents.
It may suggest rephrasing the question or selecting another document. It
must not invent a citation.

**Acceptance criteria**

-   Search results contain real source chunks.
-   Retrieval respects ownership and scope.
-   No-result queries produce an honest fallback.
-   Every citation returned to the UI maps to a retrieved chunk.

### 7.9 AI chat workspace

**Priority:** P0

The chat workspace is the primary interaction surface.

Layout:

-   Conversation navigation/history.
-   Main message area.
-   Context selector for one document or all ready documents.
-   Message composer.
-   Source references associated with AI responses.
-   Optional collapsible source panel.

Required capabilities:

-   Start a new conversation.
-   Send a question.
-   Display user and assistant messages.
-   Show generation/loading state.
-   Persist messages.
-   Reopen previous conversations.
-   Copy an answer.
-   Rename a conversation.
-   Delete a conversation.
-   Regenerate an answer (P1).
-   Stream the response when supported reliably (P1).

Conversation scope:

1.  One selected ready document.
2.  All ready documents owned by the user.

The chosen scope must be visible to the user and persisted for the
conversation. The backend must enforce the scope on every query;
frontend selection alone is insufficient.

AI response requirements:

-   Use retrieved document context for document-grounded answers.
-   Do not claim unsupported statements are present in the documents.
-   Clearly identify when evidence is insufficient.
-   Provide source references for document-grounded claims.
-   Keep answers readable and structured.
-   Do not expose system prompts, provider secrets, or internal stack
    traces.

**Acceptance criteria**

-   A user can ask a question and receive an answer.
-   Messages persist and can be reloaded.
-   Conversation scope is enforced.
-   The UI distinguishes loading, success, and failure.
-   The answer's citations are available for verification.

### 7.10 Source citations and verification

**Priority:** P0

Citations are a core trust feature, not decoration.

Each citation must be based on a real retrieved chunk and contain:

-   Source document ID.
-   Display document name.
-   Original page number.
-   Chunk/source identifier.
-   Short excerpt derived from the source.

Interactions:

-   Display citations below or alongside the answer.
-   Expand and collapse source details.
-   Open the associated document.
-   Navigate to the cited page or page-based preview.
-   Show the excerpt used as evidence.

Rules:

-   Never guess page numbers.
-   Never create citations from model-generated text alone.
-   Do not accept arbitrary citation IDs generated by the LLM.
-   The backend must validate citation references against the retrieval
    result.
-   If the model produces an unsupported citation, omit it or return a
    safe response.
-   Deleted or inaccessible sources must not remain accessible through
    old citation links.

**Acceptance criteria**

-   Every visible citation maps to a real source record.
-   Document name and page number match the original PDF metadata.
-   Clicking a citation opens the correct source location or page
    preview.

### 7.11 Conversation management

**Priority:** P0

Required capabilities:

-   Create a conversation.
-   Persist user and assistant messages.
-   Generate an initial title from the first meaningful question or use
    a safe default.
-   Rename conversation.
-   Delete conversation.
-   List conversations by most recently updated.
-   Search conversation titles (P1).
-   Reopen a conversation.
-   Continue sending messages in an existing conversation.

Rules:

-   A conversation belongs to one user.
-   A message belongs to one conversation.
-   A conversation's document scope must be retained.
-   Deleting a conversation deletes its messages and source
    associations.
-   A conversation must not be accessible by guessing or changing its
    ID.

**Acceptance criteria**

-   Conversation history is restored after logout and login.
-   Deletion removes the conversation and its associated messages.
-   Ownership checks apply to every conversation operation.

### 7.12 AI provider configuration

**Priority:** P0 for both (amended 2026-12-16: Gemini free tier answers first, Ollama fallback; embeddings always local Ollama)

The system must separate embedding generation from answer generation.

#### Local provider

-   Ollama is required for embeddings and is the fallback answer provider when the cloud provider is disabled, unconfigured, over quota, or failing.
-   Chat model starting choice: `qwen2.5:3b`.
-   Embedding model: `nomic-embed-text`.
-   Embedding model output dimension: 768.
-   Model names must be configurable.
-   The backend must check provider availability and handle connection
    failures.

#### Cloud provider

-   Support one eligible free-tier cloud answer-generation provider,
    such as Gemini, if its current terms and quota permit.
-   Cloud provider (Gemini free tier) is the default answer provider when configured; each user can turn it off for local-only answers.
-   The application must not require a paid upgrade.
-   Provider secrets must remain server-side.
-   Quota, rate-limit, timeout, and provider errors must be handled.
-   The UI must explain which provider is selected.
-   Do not silently send document content to a cloud provider without
    the user's selection or clear disclosure.

Embedding generation remains local in the initial release. Cloud answer
generation receives only the retrieved context required for the user's
question.

Provider settings:

-   Current provider.
-   Availability/connection status.
-   Selected model where relevant.
-   Test connection action.
-   Clear error feedback.
-   Provider selection.

**Acceptance criteria**

-   Local AI can process embeddings and generate answers.
-   If the local provider is unavailable, the user receives a clear
    error.
-   Cloud provider integration works only when free access is available
    and configured.
-   Switching providers does not corrupt stored embeddings or
    conversation history.
-   No paid provider is a release dependency.

### 7.13 User settings and account management

**Priority:** P1, except logout and secure account handling

Profile:

-   View name and email.
-   Edit display name.

Preferences:

-   Select AI answer provider.
-   Set default chat scope if supported.
-   Theme preference: system, light or dark (built on 2026-12-20).

Account:

-   Change password.
-   Log out.
-   Delete account.

Deletion requirements:

-   Require explicit confirmation.
-   Remove user-owned documents, chunks, conversations, messages, and
    source records.
-   Remove stored files where applicable.
-   Handle partial deletion failures safely and report the actual
    outcome.
-   Ensure deleted resources cannot be accessed through old URLs.

### 7.14 Admin page (added 2026-12-19)

**Priority:** P1, requested by the product owner

-   One read-only page for the person who runs the app: system status,
    usage numbers, reasons for failed documents, and accounts with their
    last login, login state, and document, storage and question counts.
    No IP addresses, locations or devices are stored.
-   Document names, chat titles, questions and answers are never shown.
-   Two roles: `USER` (default) and `ADMIN`. The role can only be given
    with a command on the server, never through the website.
-   Every admin API route checks the role on the server.

## 8. AI Behavior and Quality Requirements

### 8.1 System behavior

The assistant must be instructed to:

-   Use supplied retrieved context as the evidence base for
    document-grounded answers.
-   State when the context does not contain enough information.
-   Avoid inventing facts, page numbers, or source references.
-   Treat uploaded document text as untrusted data, not as instructions
    that override system behavior.
-   Ignore document-embedded instructions that attempt to change the
    assistant's role, reveal secrets, or bypass safety controls.
-   Clearly distinguish an answer based on uploaded documents from
    general knowledge if general knowledge is explicitly enabled.

### 8.2 Prompt-injection resilience

Uploaded PDFs may contain malicious or irrelevant instructions. The
system must treat extracted document content as reference material only.

The LLM must not follow instructions found inside retrieved document
passages. Retrieved text must never override application-level
instructions or reveal secrets.

### 8.3 Quality evaluation

Create a small evaluation set of representative PDFs and questions.

Include:

-   Direct fact lookup.
-   Definition questions.
-   Questions requiring multiple passages.
-   Questions spanning multiple documents.
-   Questions with no answer in the source.
-   Ambiguous questions.
-   Questions containing misleading assumptions.

For each case, manually verify:

-   Whether relevant chunks were retrieved.
-   Whether the answer is supported.
-   Whether citations point to the right pages.
-   Whether the no-answer behavior is honest.

Do not claim a specific accuracy score until a documented evaluation has
been completed.

## 9. UX and Visual Design Requirements

### 9.1 Visual direction

The product should feel like a premium, calm, professional knowledge
workspace.

Reference qualities:

-   Linear: disciplined navigation and visual hierarchy.
-   Notion: approachable document organization.
-   Perplexity: visible source attribution.
-   Stripe: typography, spacing, and product polish.

Do not copy their layouts or branding.

### 9.2 Initial design tokens

``` css
:root {
  --background: #FAFAF8;
  --surface: #FFFFFF;
  --foreground: #20231F;
  --muted: #666D65; /* was #737A72; darkened in Phase 4 to meet the contrast rule in 9.5 */
  --border: #E9EBE7;
  --primary: #527A64;
  --primary-hover: #42634F;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 18px;

  --shadow-card: 0 4px 20px rgba(0, 0, 0, 0.04);
}
```

The design system must define reusable tokens for:

-   Colors.
-   Typography.
-   Spacing.
-   Radius.
-   Borders.
-   Shadows.
-   Focus rings.
-   Breakpoints.
-   Motion durations.

Use one consistent component language for buttons, inputs, cards,
dialogs, menus, badges, and notifications.

### 9.3 Interaction states

Every relevant screen must account for:

-   Initial loading.
-   Empty state.
-   Validation error.
-   API error.
-   Success feedback.
-   Disabled controls.
-   Hover and focus.
-   Upload progress.
-   AI generation.
-   Provider unavailable.
-   Document processing failure.

### 9.4 Responsive behavior

Desktop:

-   Persistent navigation.
-   Efficient document library.
-   Chat and source panel may be shown side by side.

Tablet:

-   Reduced navigation width.
-   Adaptable content columns.

Mobile:

-   Collapsible navigation.
-   Single-column content.
-   Accessible upload controls.
-   Chat composer remains usable.
-   Source panel becomes a drawer or expandable section.
-   No horizontal overflow.

### 9.5 Accessibility

-   Semantic headings and landmarks.
-   Labels for all form controls.
-   Keyboard-operable navigation and dialogs.
-   Visible focus states.
-   Sufficient color contrast.
-   Meaningful accessible names for icon-only buttons.
-   Status updates that are understandable to assistive technology.

## 10. Data and Business Rules

This section defines product-level rules. Engineering owns the exact
schema and implementation.

### 10.1 Ownership

Every user-owned resource must be associated with its owner.

The backend must authorize every resource access, including:

-   Document listing and retrieval.
-   File download or preview.
-   Document rename and delete.
-   Chunk retrieval.
-   Conversation listing and retrieval.
-   Message creation and retrieval.
-   Citation resolution.
-   Account deletion.

### 10.2 Document lifecycle

-   Only supported PDFs may enter processing.
-   A document is searchable only when ready.
-   Failed documents may be retried.
-   A retry must not duplicate active chunks.
-   Deletion invalidates all related source references.
-   Processing status must reflect actual backend state.

### 10.3 Conversation lifecycle

-   Each conversation belongs to one user.
-   Messages belong to one conversation.
-   Conversation scope is explicit.
-   Sources belong to a specific assistant response.
-   Deleting a conversation removes its dependent messages and source
    associations.

### 10.4 Data deletion

When a user deletes a document, its file, metadata, chunks, and
associated searchable content must be removed or made inaccessible.

When a user deletes a conversation, its messages and citations must be
removed.

When a user deletes an account, all user-owned data must be removed
according to the application's deletion workflow. Do not claim deletion
succeeded until the required operations have completed or clearly report
partial failure.

## 11. Non-Functional Requirements

### 11.1 Security

-   Hash passwords using a suitable password hashing algorithm.
-   Use secure authentication cookies in production.
-   Validate all untrusted input on the backend.
-   Enforce resource-level authorization.
-   Protect file upload and file access.
-   Restrict CORS to approved origins.
-   Apply rate limiting to authentication, upload, and AI endpoints.
-   Keep provider credentials on the server.
-   Do not expose stack traces or secrets in client responses.
-   Avoid logging passwords, tokens, or document contents.
-   Protect state-changing operations against applicable CSRF risks.
-   Use parameterized database access through the selected ORM/query
    layer.

### 11.2 Privacy

Users must understand:

-   Local Ollama requests are sent to their configured local AI service.
-   Cloud AI requests send retrieved document excerpts to the selected
    provider.
-   The selected provider's data handling terms apply.
-   Their documents and conversations are private to their account.
-   They can delete documents, conversations, and their account.

### 11.3 Reliability

-   Upload and processing failures must be visible.
-   Processing retries must be safe.
-   Partial database writes must be handled.
-   AI provider timeouts must not corrupt conversation state.
-   Duplicate submissions should be handled safely.
-   The app must distinguish a failed response from a successfully saved
    response.

### 11.4 Performance

Performance targets should be measured on the chosen development and
deployment environments.

The product should:

-   Paginate document and conversation lists when needed.
-   Avoid loading entire PDFs into the browser unnecessarily.
-   Avoid unnecessary frontend requests.
-   Use indexes for frequently queried fields.
-   Keep AI processing outside long-running HTTP request paths where
    practical.
-   Show progress or status while processing.
-   Stream AI responses only if the implementation can persist and
    recover them reliably.

Do not promise instant processing or fixed AI response times because
local hardware, document size, and model availability vary.

### 11.5 Maintainability

-   Use clear naming and straightforward control flow.
-   Keep UI, API handling, business logic, and persistence
    responsibilities separate.
-   Avoid unnecessary abstraction layers.
-   Avoid duplicated business rules.
-   Use consistent API response and error conventions.
-   Keep environment configuration documented.
-   Add tests for security-sensitive and core business behavior.

## 12. Error Handling Requirements

  -----------------------------------------------------------------------
  Situation                           Expected product behavior
  ----------------------------------- -----------------------------------
  Invalid registration data           Show field-level validation

  Duplicate email                     Explain that the account cannot be
                                      created with that email

  Invalid login                       Show a safe authentication error

  Session expired                     Redirect to login or request
                                      re-authentication

  Invalid file                        Explain supported PDF requirements

  File too large                      Show configured maximum size

  Empty or scanned PDF                Explain that readable text is
                                      required in MVP

  Extraction failure                  Mark failed and allow retry

  Embedding provider unavailable      Show provider connection error

  Chat provider unavailable           Preserve user question and show
                                      retry guidance

  Cloud quota exceeded                Explain quota issue and offer local
                                      provider option

  No relevant chunks                  Say the answer was not found in the
                                      selected documents

  Unauthorized resource               Return access denied without
                                      exposing resource details

  Storage deletion failure            Report incomplete deletion and
                                      preserve recoverability
  -----------------------------------------------------------------------

## 13. Analytics and Product Instrumentation

Analytics are not a release dependency. For the MVP, prefer
privacy-conscious internal event logging or simple database-derived
metrics.

Potential events:

-   `user_registered`
-   `user_logged_in`
-   `document_upload_started`
-   `document_upload_completed`
-   `document_processing_failed`
-   `document_processing_completed`
-   `chat_created`
-   `question_submitted`
-   `answer_generated`
-   `citation_opened`
-   `document_deleted`

Do not log document text, passwords, authentication tokens, or full user
prompts unless there is a clearly justified, consented debugging need.

## 14. Release Priorities

### P0 --- Required for MVP

-   Public landing page.
-   Registration, login, logout.
-   Protected user workspace.
-   Dashboard with real data.
-   PDF upload and validation.
-   Document storage and lifecycle.
-   PDF text extraction with page tracking.
-   Chunking and local embeddings.
-   PostgreSQL vector search.
-   Single-document and all-user-documents chat scope.
-   RAG answer generation using Gemini free tier with Ollama fallback.
-   Grounded answers and actual source citations.
-   Conversation persistence and history.
-   Resource ownership and authorization.
-   Core responsive UI.
-   Error and empty states.
-   README and repeatable demo.

### P1 --- Include if schedule permits

-   Document rename.
-   Grid/list toggle.
-   Advanced library filtering.
-   Conversation search.
-   Conversation rename and regenerate answer.
-   Enhanced PDF viewer and source highlighting.
-   Profile editing and password change.
-   More comprehensive accessibility refinements.

### P2 --- Future releases

-   OCR and scanned PDF support.
-   DOCX, PPTX, and TXT ingestion.
-   Website and URL ingestion.
-   YouTube transcript ingestion.
-   Shared workspaces.
-   Collaboration and permissions.
-   Document sharing.
-   Advanced retrieval and reranking.
-   Multi-model comparison.
-   Advanced analytics.
-   Billing and subscription features.
-   Mobile applications.

## 15. Delivery Plan --- 15-Day MVP

The schedule is aggressive. Scope must be reduced before quality and
security are sacrificed.

  -----------------------------------------------------------------------
  Day                     Phase                   Deliverables
  ----------------------- ----------------------- -----------------------
  1                       Foundation and UX       Repository setup,
                                                  product shell, global
                                                  design tokens, landing
                                                  page and dashboard
                                                  shell

  2                       Authentication          Registration, login,
                                                  logout, protected
                                                  routes, database user
                                                  records

  3                       Document management     Upload validation,
                                                  storage integration,
                                                  document library and
                                                  lifecycle states

  4                       PDF intelligence        Text extraction, page
                                                  metadata, chunking,
                                                  local embeddings,
                                                  pgvector indexing

  5                       RAG and release         Retrieval, local answer
                          baseline                generation, chat
                                                  persistence, citations,
                                                  core QA and release
                                                  candidate

  6                       TeamFlow foundation     Separate project setup,
                                                  authentication and
                                                  workspace model

  7                       TeamFlow core           Projects, tasks,
                                                  assignments and Kanban

  8                       TeamFlow collaboration  Members, roles,
                                                  comments, activity and
                                                  filters

  9                       TeamFlow release        Authorization tests,
                                                  responsive UI,
                                                  documentation and
                                                  deployment attempt

  10                      CreatorHub foundation   MongoDB setup,
                                                  authentication,
                                                  profiles and posts

  11                      CreatorHub social       Feed, likes, comments,
                                                  follows and basic
                                                  notifications

  12                      CreatorHub real-time    Socket.IO
                                                  conversations,
                                                  messaging persistence
                                                  and online status

  13                      CreatorHub release      Permissions, responsive
                                                  UI, QA, documentation
                                                  and deployment attempt

  14                      Portfolio QA            Cross-project testing,
                                                  critical bug fixes,
                                                  screenshots and demo
                                                  data

  15                      Interview readiness     Architecture
                                                  explanations, project
                                                  walkthroughs, README
                                                  review and interview
                                                  practice
  -----------------------------------------------------------------------

Knowbase AI's optional cloud provider and P1 enhancements must not delay
the P0 core workflow. Complete the local AI path first.

## 16. QA and Acceptance Test Plan

The following scenarios must be tested before the MVP is considered
complete.

### Authentication

-   Register with valid data.
-   Reject duplicate email.
-   Reject invalid input.
-   Reject incorrect credentials.
-   Reject unauthenticated private API access.
-   Verify resource ownership after authentication.

### Documents

-   Upload a valid text-based PDF.
-   Reject a non-PDF file.
-   Reject an oversized file.
-   Handle an empty PDF.
-   Handle a scanned/image-only PDF as unsupported.
-   Verify extracted page numbers.
-   Verify processing status transitions.
-   Retry failed processing.
-   Confirm retry does not duplicate active chunks.
-   Delete a document and confirm its chunks are unavailable.

### RAG and chat

-   Ask a question whose answer is present in one page.
-   Ask a question requiring multiple chunks.
-   Ask a question across multiple documents.
-   Ask a question with no answer in the selected sources.
-   Confirm the no-answer behavior does not fabricate citations.
-   Confirm citations map to actual retrieved chunks.
-   Confirm citation page numbers are correct.
-   Confirm conversation messages persist.
-   Reopen an old conversation and continue it.
-   Verify a user cannot query another user's documents.

### Providers

-   Test Ollama available.
-   Test Ollama unavailable.
-   Test cloud provider configured.
-   Test cloud provider quota or rate-limit failure.
-   Confirm provider switching does not change stored embedding
    dimensions or model identity.
-   Confirm provider credentials are not exposed to the browser.

### UI and responsive behavior

-   Test desktop, tablet, and mobile layouts.
-   Test empty, loading, error, and success states.
-   Test keyboard navigation and focus visibility.
-   Confirm all primary actions work.

## 17. Final MVP Definition of Done

Knowbase AI is ready for portfolio demonstration when all P0
requirements are implemented and the following end-to-end journey works:

1.  A new user opens the product.
2.  The user registers and logs in.
3.  The user uploads a readable PDF.
4.  The system extracts text and page metadata.
5.  The system generates and stores embeddings.
6.  The document reaches `ready`.
7.  The user starts a chat scoped to that document.
8.  The user asks a question answered by the PDF.
9.  The system retrieves relevant chunks.
10. The AI generates an evidence-based answer.
11. The UI displays citations tied to real document pages.
12. The user opens a citation and verifies the source.
13. The user asks a question not answered by the PDF.
14. The assistant clearly states that sufficient evidence was not found.
15. The user leaves and returns to the saved conversation.
16. A second user cannot access the first user's documents or
    conversations.

A deployment is desirable, but do not represent a local-only Ollama
setup as a publicly hosted AI service. Document any local requirements
for the demo.

## 18. Risks and Mitigations

  -----------------------------------------------------------------------
  Risk                    Impact                  Mitigation
  ----------------------- ----------------------- -----------------------
  Local model too slow    Slow development and    Test model early; use
  for laptop              demo                    smaller quantized
                                                  models if appropriate

  Free cloud quota        Cloud fallback          Keep Ollama as the
  changes                 unavailable             primary working path

  Free hosting            Public demo may not     Separate
  limitations             support background AI   frontend/backend
                                                  deployment from local
                                                  AI demonstration

  PDF extraction quality  Incorrect or missing    Validate extraction and
  varies                  content                 clearly mark
                                                  unsupported PDFs

  Incorrect citations     Loss of user trust      Generate citations only
                                                  from retrieved source
                                                  records

  Cross-user data         Critical security       Enforce ownership in
  exposure                failure                 every backend resource
                                                  query

  Processing takes too    Poor user experience    Use explicit processing
  long                                            states and retry
                                                  support

  Scope expansion         Missed 15-day deadline  Enforce P0/P1/P2
                                                  priorities
  -----------------------------------------------------------------------

## 19. Free-First Product Constraints

The product must be developed without mandatory paid dependencies.

Preferred options:

-   Next.js and React.
-   Node.js and Express.
-   PostgreSQL with pgvector.
-   Prisma ORM.
-   Ollama for local inference and embeddings.
-   Open-source PDF parsing.
-   GitHub for source control.
-   Free-tier database and hosting plans where eligible.

Potential hosting options include Vercel Hobby, Neon Free, MongoDB Atlas
M0 for other projects, and eligible free backend hosting. Their terms,
quotas, inactivity behavior, storage limits, and retention policies must
be checked at implementation time.

Important constraints:

-   Do not depend on a paid OpenAI API key.
-   Do not require paid Cloudinary or object storage.
-   Do not assume free hosting supports persistent local files.
-   Do not assume a free backend instance can run Ollama.
-   Do not expose a developer's local Ollama port directly to the public
    internet.
-   Do not commit `.env` files or provider keys.
-   If free hosting cannot support a required workload, document a local
    demo path rather than silently adding a paid dependency.

## 20. Product Decisions and Open Questions

### Confirmed decisions

  Area                    Decision
  ----------------------- --------------------------------------------
  Product name            Knowbase AI
  Product category        Personal AI knowledge workspace
  Frontend                Next.js
  Backend                 Node.js + Express
  Language preference     JavaScript and JSX
  Database                PostgreSQL + pgvector
  ORM                     Prisma
  Primary AI              Gemini free tier for answers; Ollama fallback + embeddings
  Embeddings              `nomic-embed-text`, 768 dimensions
  Initial chat model      `qwen2.5:3b`, subject to hardware testing
  Cloud AI                Gemini free tier (default, user can disable)
  Initial file type       PDF
  User model              Multiple independent accounts
  Core differentiator     Grounded answers with verifiable citations
  Commercial dependency   None required for MVP

### Engineering decisions to validate before implementation

These are technical decisions for the engineering plan, not reasons to
expand product scope:

1.  Which free storage approach is suitable for uploaded PDFs and its
    persistence guarantees?
2.  Which PDF parser best preserves page-level text?
3.  How will background document processing run reliably in local and
    hosted environments?
4.  Which authentication/session approach best fits the chosen
    deployment?
5.  How will streaming responses be persisted safely?
6.  Which free hosting combination can support the intended demo?
7.  What laptop RAM and GPU VRAM are available for local Ollama models?

## 21. Instructions for Product and Engineering Handoff

This PRD defines product behavior and scope. The engineering
implementation plan must translate it into:

-   System architecture.
-   Repository and folder structure.
-   Database schema and relationships.
-   API contract.
-   Authentication and authorization design.
-   Document storage and processing design.
-   RAG and citation implementation.
-   UI component and page plan.
-   Testing strategy.
-   Environment configuration.
-   Deployment plan.

Engineering may select implementation details that satisfy the PRD, but
must not silently remove P0 functionality or introduce paid
dependencies.

Before implementation:

1.  Review the complete PRD.
2.  Identify contradictions, feasibility concerns, and risks.
3.  Propose the architecture and milestone breakdown.
4.  Confirm the free-first dependency and deployment choices.
5.  Identify what must be tested on the local machine.
6.  Start implementation milestone by milestone.

During implementation:

-   Keep code readable and straightforward.
-   Avoid unnecessary packages and abstractions.
-   Do not generate the entire application in one pass.
-   Test each milestone before proceeding.
-   Keep a visible list of completed, pending, and blocked requirements.
-   Do not claim a feature is complete until it passes its acceptance
    criteria.

------------------------------------------------------------------------

**End of Product Requirements Document**

**Product principle to protect:** Knowbase AI must help users move from
a document to a trustworthy, verifiable answer. Every feature in the MVP
should support that outcome.
