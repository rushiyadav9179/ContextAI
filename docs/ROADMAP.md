# ContextAI Roadmap

## Phase 1: Foundation & Frontend Architecture (Completed)
- [x] Monorepo setup (React + Vite + TypeScript, Express + TypeScript)
- [x] Warm light design system with Tailwind CSS v4 & Motion
- [x] Landing Page with interactive product preview & RAG pipeline showcase
- [x] AI Chat Workspace with citation cards, source inspector, and mobile bottom sheets
- [x] Document Library with drag-and-drop simulation, search, preview, and delete confirmation
- [x] Interactive RAG Playground (chunking, Top-K, LangGraph flow, token & latency diagnostics)
- [x] Settings & live `/api/health` verification

## Phase 2: Document Ingestion & Vector Pipeline (Planned)
- [ ] Real file upload endpoint with PDF/DOCX/TXT text extraction
- [ ] Configurable recursive chunking service
- [ ] Embedding generation & vector database integration
- [ ] Hybrid dense + BM25 retrieval with Reciprocal Rank Fusion

## Phase 3: LangGraph Orchestration & Streaming (Planned)
- [ ] Stateful LangGraph retrieval + reranking + synthesis workflow
- [ ] Server-Sent Events (SSE) token streaming to `/chat`
- [ ] Real-time execution telemetry feeding the RAG Playground

## Phase 4: Auth & Multi-Tenant Workspaces (Planned)
- [ ] Authentication & role-based access control
- [ ] Workspace-isolated vector namespaces
- [ ] Evaluation suite for citation precision & faithfulness
