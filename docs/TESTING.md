# Testing

## Recorded local development results — December 2026

The developer ran a PowerShell lifecycle script against the running API and reported all 16 assertions passing:

1. Backend health
2. Document listing
3. Document upload (temporary TXT)
4. Chunk generation
5. Embedding dimensions (3072)
6. Document preview
7. Stored chunks available
8. Semantic search
9. Correct document retrieved
10. RAG pipeline
11. Correct grounded answer
12. Source citations
13. Irrelevant question abstention
14. Document deletion
15. Original library count restored
16. Deleted document absent from vector search

The temporary Project Nebula test document contained a unique verification code. The reported answer was `The verification code of Project Nebula is NEBULA-7829 [1].` The document was removed after testing. Absence from retrieval is evidence of cleanup in the tested query, not a complete database integrity proof.

## Negative checks

| Case | Observed HTTP status |
|---|---|
| Missing question | 400 |
| Invalid document ID | 400 |
| Nonexistent document | 404 |
| Missing upload | 400 |
| Unknown endpoint | 404 |
| Shared AI rate limit exceeded | 429 |

Invalid search payloads were used to exercise rate limiting without making valid embedding requests. The earlier invalid chat request consumed one request from the same limiter.

## Build and audit

Run from the root:

```bash
npm --prefix apps/api run typecheck
npm --prefix apps/web run lint
npm run build
npm --prefix apps/api audit --omit=dev
npm --prefix apps/web audit --omit=dev
```

Latest reported build succeeded, frontend lint reported zero warnings/errors, and both production dependency audits reported zero known vulnerabilities during development. Main JS bundle after route splitting was 335.53 kB minified (105.20 kB gzip), compared with 755.22 kB immediately before splitting. Other shared and route bundles still load as required; this is not a measured page-speed improvement.

## Reproduce manually

With a local API and test database, record the initial library count, upload a uniquely named TXT containing a unique fact, inspect its chunks, search and ask for the fact, inspect the returned source, try an unrelated question, delete only the test document, and verify it is absent from both the list and search. Use the examples in API.md. Test abstention with a known unrelated query; its outcome depends on corpus and threshold.

## Coverage gaps

No comprehensive checked-in automated test suite is evidenced; `npm test` is a placeholder. Expand testing to PDFs, corrupt files, size limits, malformed JSON, provider failures, concurrent requests, context-budget exhaustion, adversarial document instructions, responsive UI and access controls before public deployment.
