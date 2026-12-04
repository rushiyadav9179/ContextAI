# ContextAI — AI-Powered RAG Knowledge Assistant

**Turn your documents into searchable knowledge and grounded AI answers.**

ContextAI is a full-stack TypeScript application implementing retrieval-augmented generation (RAG). Upload PDF or TXT documents, ask natural-language questions, inspect supporting passages, and explore retrieval scores, token usage and execution traces in RAG Studio.

## Why ContextAI?

General-purpose language models do not automatically know the contents of private documents. ContextAI retrieves relevant passages from a persistent knowledge base before generating an answer. A conditional relevance check can skip generation when retrieval confidence is insufficient. Source markers help users inspect the supplied evidence, but do not guarantee factual correctness.

## Features

- **AI Chat:** document-grounded responses with inspectable context sources.
- **Document Library:** upload, index, preview extracted passages and delete documents.
- **Semantic retrieval:** Gemini embeddings (3072 dimensions), PostgreSQL and pgvector cosine similarity.
- **RAG Studio:** independent vector search or full RAG execution; scores, latency, token estimates, provider-reported generation usage and workflow traces.
- **Conditional generation:** LangGraph relevance routing and budget-aware context selection.
- **Preferences:** browser-persisted default Top-K and reduced motion; session conversation management.
- **Engineering:** typed API, validation, rate limiting, route-level lazy loading and responsive UI.

## Architecture

```mermaid
flowchart TD
    UI[React + TypeScript] --> API[Express API]
    API --> U[Document ingestion]
    U --> C[Extract and split text]
    C --> E[Gemini embeddings]
    E --> DB[(Supabase PostgreSQL + pgvector)]
    API --> R[LangGraph retrieval]
    R --> Q[Query embedding]
    Q --> DB
    DB --> V[Evaluate retrieved scores]
    V -->|Relevant| O[Optimize context]
    O -->|Context fits| G[Gemini generation]
    V -->|Not relevant| A[Abstain]
    O -->|No context fits| A
    G --> S[Answer and diagnostics]
    A --> S
    S --> UI
```

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Motion |
| Backend | Node.js, Express, TypeScript, Zod, Multer, pdf-parse |
| AI | Gemini, LangChain, LangGraph, recursive character splitting |
| Database | Supabase PostgreSQL, pgvector, SQL RPC |
| Security | Helmet, CORS, rate limiting, server-side credentials, database RLS |
| Tooling | npm, concurrently, oxlint, Git |

## Screenshots

<!-- Add actual application screenshots under docs/screenshots/ and link them here. Do not include sensitive document content. -->

## Local setup

Prerequisites: Node.js compatible with the installed dependencies (development tested on Node 22.22.3), npm, a Supabase project, and a Google API key with access to compatible embedding and chat models.

From the repository root:

```bash
npm ci
npm --prefix apps/api ci
npm --prefix apps/web ci
```

1. On a **new, empty** Supabase project, run `docs/schema.sql` in the SQL Editor. Review the schema first; do not apply it blindly to an existing database.
2. Copy `apps/api/.env.example` to `apps/api/.env` and configure your credentials, embedding model and supported Gemini generation model. The embedding model must return 3072 dimensions. Never expose the Supabase service-role key in the frontend.
3. Start both applications:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API health: http://localhost:4000/api/health
- RAG Studio: http://localhost:5173/playground

Vite proxies `/api` to the local API. The production build alone does not configure a production reverse proxy or access controls.

## Engineering configuration

| Setting | Value |
|---|---|
| Input formats | PDF (extractable text), TXT |
| File size / chunk limit | 10 MiB / 100 chunks per document |
| Chunk size / overlap | 500 / 100 characters |
| Embedding dimensions | 3072 |
| Retrieval | Exact cosine similarity, Top-K 1–10 (default 3) |
| Relevance threshold | 0.55 (experimental heuristic) |
| Estimated input budget | 2048 tokens |
| Output reservation | 1024 tokens |

## Validation

During local development, 16 document lifecycle assertions and six negative API checks passed. TypeScript, frontend lint and production builds passed; npm production dependency audits reported zero known vulnerabilities at the time of testing. These are recorded development checks, not an exhaustive automated test suite.

```bash
npm --prefix apps/api run typecheck
npm --prefix apps/web run lint
npm run build
npm --prefix apps/api audit --omit=dev
npm --prefix apps/web audit --omit=dev
```

The root and API `npm test` scripts are placeholders, not working test suites.

## Repository layout

```text
ContextAI/
  apps/api/src/
    config/       # Supabase client
    controllers/  # Document ingestion
    middleware/   # File upload handling
    rag/          # Retrieval, graph, prompt, token management
    routes/       # REST endpoints
    services/     # Text extraction
  apps/web/src/
    components/   # Layout and reusable UI
    context/      # Session conversations and preferences
    features/     # Chat, library, studio, settings
    services/     # API clients
  docs/           # Engineering documentation and database setup
  package.json    # Development and build orchestration
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [REST API](docs/API.md)
- [Database](docs/DATABASE.md)
- [Testing](docs/TESTING.md)
- [Security](docs/SECURITY.md)

## Current scope and limitations

ContextAI is a verified **local single-user prototype**, not a production-ready multi-tenant service. It does not implement authentication, per-user document isolation, OCR, hybrid retrieval, reranking, conversation memory in the LLM, or streaming generation. Chat history is session-based. Token counts before generation are estimates; citations and relevance checks are not guarantees against hallucinations. Google and Supabase are external services and may incur costs. Use non-sensitive test data.
