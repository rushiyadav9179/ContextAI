# Architecture

## Design

React communicates with an Express REST API through the Vite development proxy. The backend owns Google and Supabase credentials. Document ingestion and query processing are separate flows. PostgreSQL persists extracted passages and embeddings; React state holds session conversations, and localStorage holds preferences. The four pages are lazy loaded.

## Ingestion

```mermaid
flowchart LR
    F[PDF or TXT] --> M[Multer validation]
    M --> T[Extract text]
    T --> C[Recursive character splitting]
    C --> E[Gemini document embeddings]
    E --> D[(Documents and document chunks)]
```

Multer uses in-memory storage, one file up to 10 MiB. Extraction requires readable text; no OCR. Recursive splitting targets 500 characters with 100-character overlap. A maximum of 100 chunks is accepted. Embeddings have 3072 dimensions. The controller writes document metadata and bulk inserts chunks; failed indexing attempts best-effort metadata cleanup, not a cross-service atomic transaction. Original binary files are not stored by this design.

## Query execution

```mermaid
flowchart TD
    S([START]) --> R[retrieve]
    R --> E[evaluate]
    E -->|Highest score >= 0.55| G[generate node]
    E -->|Below threshold| A[abstain node]
    G --> O[Optimize context inside generate]
    O -->|No chunks fit| B[Return without generation]
    O -->|Chunks fit| L[Invoke prompt and Gemini]
    A --> Z([END])
    B --> Z
    L --> Z
```

The four registered LangGraph nodes are retrieve, evaluate, generate and abstain. `optimize` is a workflow trace stage inside generate, not a separate registered graph node. Query embedding and `match_chunks` retrieval occur before evaluation. The threshold is a heuristic applied to the highest result, not a calibrated probability or per-chunk filter. Search-only bypasses generation and exposes raw ranked results.

## Context budget

`tokens.ts` estimates tokens as `ceil(characterCount / 4)`. It formats the actual prompt messages and adds a 20-token allowance, then greedily accepts ranked chunks if the candidate prompt fits the 2048 estimated input budget. The reported reservation is 1024 output tokens. Estimates are not a tokenizer or hard provider-side limit. Actual generation usage is returned when supplied by the provider; embeddings are not included in that usage.

## Response interpretation

`pipeline.ts` maps retained context to numbered sources. For a relevant result these sources represent supplied context, not a verified list of claims cited by the model. `retrievedCount` and `highestScore` reflect final graph chunks (which may be reduced by optimization), not always raw retrieval. `generationSkipped` is derived from the absence of `generate` in the execution trace. A relevant query may still skip generation if no context fits. An LLM-generated abstention is also possible even when generation runs.

## Trade-offs

- Exact vector search favors simplicity over large-corpus scalability.
- Stateless questions avoid conversation-context complexity.
- Approximate token budgeting is inexpensive but imperfect.
- External AI/database calls contribute variable latency.
- Local-only deployment reduces exposure but does not implement authentication.
- No retry-safe ingestion transaction or duplicate detection is guaranteed.
