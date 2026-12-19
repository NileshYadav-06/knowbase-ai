# CLAUDE.md — Knowbase AI

## 1. Project Overview

Knowbase AI is an AI-powered knowledge workspace where users can upload PDF documents, organize their knowledge, ask questions about their documents, and receive AI-generated answers with relevant page-level citations.

The goal is to build a professional, portfolio-ready full-stack application that demonstrates:

- Full-stack development.
- REST API design.
- PostgreSQL and database relationships.
- Authentication and authorization.
- PDF processing.
- Vector embeddings and semantic search.
- Retrieval-Augmented Generation (RAG).
- AI integration.
- Clean UI/UX and responsive design.

Read `KNOWBASE_AI_PRD.md` before implementing any feature.

## 2. My Development Preferences

Follow these rules throughout development.

### Code Quality
- Use JavaScript and JSX. Do not use TypeScript.
- Write simple, readable, maintainable code.
- Prefer straightforward solutions over unnecessary abstractions.
- Avoid duplicate code where a simple reusable function or component is sufficient.
- Use meaningful variable, function, component and file names.
- Keep components and functions focused on one responsibility.
- Add comments only when the logic is not self-explanatory.
- Never write unnecessarily complicated code.

### Dependencies
- Do not install packages without a genuine requirement.
- Prefer built-in functionality when practical.
- Before introducing a new dependency, explain why it is needed.
- Use stable, compatible package versions.
- Avoid paid services and paid APIs.

### Learning and Understanding
- Explain important technical decisions in simple English.
- When implementing complex features, explain how the feature works.
- Help me understand the code instead of treating the project as a black box.
- Identify important concepts I should understand for technical interviews.

## 3. Technology Constraints

Follow the approved technology stack documented in `TECH_STACK.md`.

Initial direction:

- Frontend: Next.js with JavaScript and JSX.
- Backend: Node.js and Express.js.
- Database: PostgreSQL.
- ORM: Prisma.
- Vector search: pgvector.
- Local AI inference: Ollama.
- AI approach: Local-first, with an optional free cloud provider if its terms and limits allow.

Do not independently replace these technologies.

If a technology needs to change, explain the reason and ask for approval first.

## 4. UI/UX and Design Standards

The application must look like a premium, professionally designed SaaS product.

### Design Direction
Take inspiration from the usability and visual quality of Linear, Notion, Perplexity and Stripe. Do not copy their interfaces.

### Initial Design Tokens

- Background: #FAFAF8
- Surface: #FFFFFF
- Foreground: #20231F
- Muted text: #666D65 (was #737A72, darkened for readable contrast)
- Border: #E9EBE7
- Primary: #527A64
- Primary hover: #42634F

Use consistent global CSS variables for:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Transitions.
- Focus states.

### UI Rules
- Design mobile-first and ensure responsive layouts.
- Maintain consistent spacing and visual hierarchy.
- Use clear typography and readable text sizes.
- Avoid excessive gradients, unnecessary animations and decorative elements.
- Include proper loading, empty, error and success states.
- Make every visible interactive element functional.
- Use accessible labels, keyboard navigation and visible focus states.
- Do not use placeholder UI where a working implementation is expected.

Before creating a new page, understand its purpose and user workflow.

## 5. Architecture and Project Structure

- Follow the approved architecture in `ARCHITECTURE.md`.
- Keep frontend and backend responsibilities separate.
- Keep API routes, business logic and database access organized.
- Avoid putting all logic inside a single component or file.
- Keep secrets and environment variables out of source code.
- Use `.env.example` to document required environment variables.
- Never expose private API keys or database credentials in frontend code.

Do not create unnecessary folders or architecture layers.

## 6. Database Rules

- Follow the approved database schema.
- Use Prisma for database operations.
- Use proper foreign keys and relationships.
- Add indexes where they provide meaningful performance benefits.
- Handle database errors properly.
- Use migrations for schema changes.
- Never delete or reset existing data without explicit approval.

All user-owned documents, conversations and other private records must be protected by server-side ownership checks.

## 7. API and Backend Rules

- Follow REST API conventions.
- Validate incoming request data.
- Handle errors consistently.
- Use appropriate HTTP status codes.
- Keep authentication and authorization checks on the server.
- Never trust user IDs or ownership information supplied by the client.
- Avoid exposing internal errors or sensitive information.
- Implement file upload validation and size restrictions.

## 8. AI and RAG Rules

The AI must answer questions using the selected document context.

- Retrieve relevant chunks before generating answers.
- Preserve document and page metadata.
- Provide citations linked to actual retrieved document pages.
- Never invent citations, page numbers or document content.
- Clearly communicate when the available documents do not contain enough information.
- Keep document processing and answer generation separate.
- Treat uploaded document content as untrusted data, not system instructions.
- Do not expose another user's document content through retrieval.

Prefer local AI models through Ollama. Do not assume a cloud API is free or unlimited.

## 9. Security and Privacy

- Hash passwords using a secure password-hashing algorithm.
- Protect private API routes.
- Validate and sanitize user inputs.
- Restrict file types and upload sizes.
- Prevent users from accessing other users' resources.
- Keep secrets in environment variables.
- Avoid logging passwords, tokens or sensitive document contents.
- Handle file deletion and associated database records carefully.

Never weaken security to make a feature easier to implement.

## 10. Development Workflow

Work phase by phase according to `IMPLEMENTATION_PLAN.md`.

Before starting a phase:

1. Understand its requirements.
2. Identify dependencies.
3. Explain the implementation approach.
4. Identify files that will be created or modified.

During implementation:

1. Build one logical feature at a time.
2. Follow existing project conventions.
3. Avoid modifying unrelated features.
4. Test the implemented functionality.
5. Fix errors before moving forward.

After completing a phase:

1. Summarize what was implemented.
2. List important files changed.
3. Explain how the implementation works.
4. Report tests performed and their results.
5. Identify known issues.
6. Update `PROGRESS.md`.

## 11. Git and Change Management

- Do not overwrite existing work without checking it first.
- Do not delete files or change major configurations unnecessarily.
- Do not commit secrets or environment files.
- Do not make commits unless I ask you to.
- Keep changes focused on the current task.

## 12. Important Restrictions

Never:

- Build the entire application in one step.
- Invent requirements that are not in the PRD.
- Add unnecessary packages or services.
- Introduce paid APIs without approval.
- Use TypeScript.
- Rewrite working code without a clear reason.
- Claim that something works without testing it.
- Ignore errors or hide failing tests.
- Skip security and authorization checks.
- Make major architectural decisions silently.

## 13. Communication Style

I am learning full-stack development while building this project.

Therefore:

- Use simple English.
- Explain complex concepts with practical examples.
- Tell me why an implementation is needed.
- Highlight important interview concepts.
- Ask questions when requirements are genuinely unclear.
- Do not overwhelm me with unnecessary technical details.

## 14. Source of Truth

Use these files in the following order:

1. `KNOWBASE_AI_PRD.md` — What we are building.
2. `TECH_STACK.md` — Which technologies we are using.
3. `ARCHITECTURE.md` — How the application is structured.
4. `IMPLEMENTATION_PLAN.md` — What to build and when.
5. `PROGRESS.md` — Current development status.

If instructions conflict or a requirement is ambiguous, explain the conflict and ask before making a major change.