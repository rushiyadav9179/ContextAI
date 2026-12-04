# Database

Supabase PostgreSQL stores document metadata and vectorized chunks. The API uses the `match_chunks` RPC and maps returned rows into typed retrieval results.

```mermaid
erDiagram
    documents ||--o{ document_chunks : contains
    documents {
        uuid id PK
        text name
        text file_type
        integer size_bytes
        integer character_count
        integer chunk_count
        timestamptz created_at
    }
    document_chunks {
        uuid id PK
        uuid document_id FK
        text content
        integer chunk_index
        vector embedding
        timestamptz created_at
    }
```

Embeddings have 3072 dimensions. Chunks use a zero-based index unique within each document. Deleting the parent cascades to its chunks. The backend uses exact cosine distance (`<=>`), returning `1 - distance` as similarity, ranked nearest first. This is not a percentage probability of correctness. No approximate-nearest-neighbor index is claimed.

## Provisioning

`schema.sql` is a reconstructed setup script based on the previously implemented schema and RPC contract, not an export of the live Supabase database. Run it on an empty Supabase project and verify with the lifecycle test. It assumes pgvector is installed in the `extensions` schema (standard for this setup). If already installed elsewhere, adjust the qualified vector type and search path before running. Existing databases should not be reset or modified blindly.

RLS is enabled; direct access for anon and authenticated roles is revoked. The backend service role has access, including execution of the security-invoker RPC. This is not end-user isolation: the service role bypasses RLS and the API currently has no user authentication. Never put its key in client code.
