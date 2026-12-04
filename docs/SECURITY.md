# Security and deployment boundaries

## Implemented local protections

- Default API bind address `127.0.0.1`; Helmet headers and disabled Express identification header.
- Configured CORS origin (default localhost frontend), 100 KB JSON parser limit.
- General API limit 100 requests/15 minutes; shared chat/search 10/minute; upload 10/15 minutes. In-memory per-IP counters reset on restart.
- Zod query and UUID validation; upload extension/MIME checks, one file, 10 MiB and 100 chunks per document.
- Server-only Google and Supabase secrets, ignored `.env`, placeholder `.env.example`.
- Database RLS and restricted direct client access.
- Prompt instructs model to treat document content as untrusted data and avoid fabricated citations.

## Limitations and threat model

This is a local single-user prototype. CORS and rate limits are not authentication; anyone able to access the API can operate on the shared knowledge base. A development proxy can expose a loopback API if that proxy is exposed externally. Do not expose either server publicly, including via tunnels, without access protection. The service-role key bypasses RLS. File MIME and extension checks are not malware detection. Memory-based PDF parsing and simultaneous uploads can consume resources. Prompt instructions cannot guarantee prompt-injection resistance or correctness. Document chunks and queries are sent to external AI services; stored text and vectors reside in Supabase. Use non-sensitive data and review provider terms and retention policies.

## Publication checklist

Review staged changes and repository history for credentials; the initial pattern scan only checked tracked working-tree files. Inspect newly added files before staging. Rotate any exposed credentials even if removed from Git. Exclude local review dumps, actual environment files, sensitive screenshots and documents. Production dependency audits are point-in-time checks, not a security certification.

## Before public deployment

Require server-enforced authentication or a protected single-user gateway; for multi-user use, implement ownership checks and tenant isolation at every endpoint and query. Configure HTTPS, trusted proxies, production routing, persistent rate limiting and quotas, safe errors, monitoring and resource limits. Verify deletion, backups and retention policies. Never distribute privileged keys to the browser. A public source repository is distinct from a public running API.
