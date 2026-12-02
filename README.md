# ContextAI — AI-Powered RAG Knowledge Assistant

**Your knowledge. Intelligently connected.**

ContextAI is a full-stack TypeScript monorepo featuring a warm, editorial React frontend and an Express API service. The current milestone delivers the complete responsive frontend architecture—including the Landing Page, AI Chat Workspace, Document Library, Interactive RAG Playground, and Settings—powered by clearly labelled illustrative demo data.

## Tech Stack

- **Frontend (`apps/web`)**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Motion, Lucide Icons, React Markdown (`remark-gfm`), Sonner, Axios.
- **Backend (`apps/api`)**: Node.js, Express 5, TypeScript, Helmet, CORS, Dotenv, Zod.

## Project Structure

```text
ContextAI/
├── apps/
│   ├── api/                 # Express + TypeScript backend (port 4000)
│   │   └── src/index.ts     # /api/health endpoint
│   └── web/                 # React + Vite frontend (port 5173)
│       └── src/
│           ├── components/  # Reusable UI primitives & AppShell layout
│           ├── context/     # Shared client-side demo & settings state
│           ├── data/        # Clearly labelled illustrative demo data
│           ├── features/    # landing, chat, library, playground, settings
│           ├── lib/         # Utilities & environment config
│           ├── services/    # API health client
│           └── types/       # Domain TypeScript interfaces
├── docs/
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
└── package.json             # Root dev & build orchestration
```

## Quick Start

From the repository root (`D:\04_Projects\ContextAI`):

```bash
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:4000`
- **Health Check**: `http://localhost:4000/api/health` (proxied at `/api/health` in Vite dev)

## Available Scripts

| Command | Scope | Description |
| --- | --- | --- |
| `npm run dev` | Root | Starts API (4000) and Web (5173) concurrently |
| `npm run build` | Root | Builds API and Web for production |
| `npm --prefix apps/web run lint` | Web | Runs `oxlint` across frontend source |
| `npm --prefix apps/api run typecheck` | API | Runs `tsc --noEmit` on backend |
