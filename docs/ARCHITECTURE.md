# ContextAI Architecture

## Overview

ContextAI is organized as a monorepo with strict separation between the client application (`apps/web`) and the backend API (`apps/api`).

## Frontend Architecture (`apps/web`)

### Design System
- **Theme**: Warm alabaster canvas (`#FCFBF9`), crisp white surfaces (`#FFFFFF`), and subtle indigo/lavender accents (`#4F46E5`, `#8B5CF6`).
- **Typography**: `Plus Jakarta Sans` for UI and body copy, `Instrument Serif` for editorial hero accents, and `JetBrains Mono` for metrics, scores, and code blocks.
- **Responsive Strategy**:
  - **Desktop (`>= 768px`)**: Collapsible left navigation rail (`AppShell`), spacious central workspace, and optional right-side inspector panels.
  - **Mobile (`< 768px`)**: Bottom navigation bar with safe-area padding (`env(safe-area-inset-bottom)`), `100dvh` viewport sizing for mobile keyboards, and bottom sheets (`Sheet.tsx`) for source citations, conversation history, document previews, and RAG parameter controls.

### Feature Modules
- `features/landing`: Marketing landing page, interactive product preview, and visual RAG pipeline overview.
- `features/chat`: Multi-conversation workspace with markdown/GFM rendering, file attachments, citation cards, expandable source inspector, and loading/empty/error states.
- `features/library`: Drag-and-drop and file-picker upload simulation (`.pdf`, `.docx`, `.txt`), search/type filtering, grid/list views, preview modal/sheet, and delete confirmation dialog.
- `features/playground`: Local-state RAG parameter controls (chunk size, overlap, Top-K, embedding model, prompt template), LangGraph node visualization, token/context gauges, retrieved chunk inspector, and execution timeline.
- `features/settings`: Profile, AI model preferences, RAG defaults, appearance preferences (persisted in `localStorage`), and live `/api/health` connectivity check.

### API & Proxy Boundary
- `vite.config.ts` proxies `/api/*` requests to `http://localhost:4000`.
- `src/lib/env.ts` reads `VITE_API_BASE_URL` (defaulting to relative `/api` paths) with zero secrets stored in client code.

## Backend Architecture (`apps/api`)
- Express 5 server with `helmet` security headers and `cors` configured for `CLIENT_URL` (`http://localhost:5173` by default).
- Exposes `GET /api/health` returning `{ status: "healthy", service: "ContextAI API" }`.
