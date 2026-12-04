# REST API

Local base URL: `http://localhost:4000/api`. All calls use the shared local knowledge base. JSON requests use `Content-Type: application/json`; upload uses multipart form data with field `file`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Express connectivity |
| GET | `/documents` | List document metadata |
| POST | `/documents/upload` | Extract, embed and store a document |
| GET | `/documents/:id` | Preview stored passages |
| DELETE | `/documents/:id` | Remove document and cascading chunks |
| POST | `/search` | Raw vector search |
| POST | `/chat` | Full RAG pipeline |

## Examples

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/documents
curl -F "file=@sample.txt;type=text/plain" http://localhost:4000/api/documents/upload
curl http://localhost:4000/api/documents/DOCUMENT_UUID
curl -X DELETE http://localhost:4000/api/documents/DOCUMENT_UUID
```

Replace `DOCUMENT_UUID` with an actual ID. Delete only a document you intend to remove. Windows PowerShell users can use `curl.exe` instead of `curl`.

Search body:

```json
{"query":"How does RAG work?","topK":3}
```

Chat body:

```json
{"question":"How does RAG work?","topK":3}
```

Both accept nonempty strings up to 2000 characters and Top-K from 1 to 10 (default 3). IDs must be UUIDs.

## Response contracts

- Health: `status`, `service` (no `success` field required).
- Listing: `success`, `documents` containing `id`, `name`, `file_type`, `size_bytes`, `character_count`, `chunk_count`, `created_at`.
- Upload: `success`, `message`, `document` (ID, name, size, character count, chunk count, chunk size, overlap, dimensions and chunks), `totalStoredVectors`.
- Preview: `success`, `document`, `chunks` (`id`, `content`, `chunk_index`, zero-based).
- Delete: `success`, `message`.
- Search: `success`, `query`, `topK`, `totalStoredVectors`, `retrievedCount`, `latencyMs`, `results`. Each result contains `id`, `text`, `score`, `metadata` (`documentId`, `source`, `chunkIndex`).
- Chat: `success`, question envelope and pipeline fields listed below.

Illustrative chat pipeline fields (not a captured response):

```json
{
  "answer": "The verification code is NEBULA-7829 [1].",
  "citations": [{"index":1,"chunkId":"example-chunk-id","documentId":"example-document-id","source":"sample.txt","chunkIndex":0,"score":0.7,"excerpt":"The verification code is NEBULA-7829."}],
  "retrievedCount": 1,
  "highestScore": 0.7,
  "relevant": true,
  "workflow": ["retrieve", "evaluate", "optimize", "generate"],
  "generationSkipped": false,
  "tokenUsage": null,
  "latencyMs": 2000,
  "tokenBudget": {"estimatedInputTokens":300,"estimatedContextTokens":50,"inputBudget":2048,"reservedOutputTokens":1024,"droppedChunks":0,"budgetUtilization":14.65}
}
```

The IDs, scores, timing and token estimates above are illustrative; real IDs are UUIDs. Real context sources contain `index`, `chunkId`, `documentId`, `source`, `chunkIndex`, `score`, `excerpt`. `tokenUsage` may contain `input_tokens`, `output_tokens`, `total_tokens`. `tokenBudget` may contain `estimatedInputTokens`, `estimatedContextTokens`, `inputBudget`, `reservedOutputTokens`, `droppedChunks`, `budgetUtilization`. For abstention, inspect the workflow and generationSkipped flag; relevance and generation are distinct.

## Errors and limits

Verified: HTTP 400 for missing question, invalid UUID and missing upload; 404 for nonexistent document and unknown endpoint; 429 when rate limit is exceeded. Error responses for these cases contain `success:false` and `message`. Unexpected processing errors and middleware failures are not guaranteed to share this JSON envelope. General limit 100 requests/15 minutes; shared search/chat 10/minute; uploads 10/15 minutes. Counters are in-memory.
