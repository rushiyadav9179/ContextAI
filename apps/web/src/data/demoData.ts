import type {
  Conversation,
  DocumentItem,
  EmbeddingModelInfo,
  PlaygroundConfig,
  RetrievedChunk,
  UserSettings,
  WorkflowStage,
} from '@/types'

export const DEMO_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    name: 'RAG_Architecture_Spec_2026.pdf',
    fileType: 'PDF',
    sizeLabel: '2.4 MB',
    sizeBytes: 2_411_724,
    chunkCount: 48,
    tokenCount: 24_600,
    status: 'indexed',
    uploadedAt: '2 hours ago',
    summary:
      'Reference specification covering hybrid dense + BM25 retrieval, semantic chunking boundaries, and LangGraph orchestration states.',
    tags: ['Architecture', 'RAG', 'Demo'],
    excerpts: [
      'Chunking strategy uses recursive character splitting at 512 tokens with 64-token overlap to preserve cross-paragraph entity references and section headings.',
      'Hybrid retrieval combines cosine similarity over dense embeddings with reciprocal rank fusion (RRF, k=60) against lexical BM25 scores before cross-encoder reranking.',
      'Every synthesized claim must map to a deterministic chunk_id and source offset so the UI inspector can highlight exact provenance.',
    ],
    isDemo: true,
  },
  {
    id: 'doc-2',
    name: 'Enterprise_Security_SOC2.pdf',
    fileType: 'PDF',
    sizeLabel: '1.8 MB',
    sizeBytes: 1_887_436,
    chunkCount: 36,
    tokenCount: 18_400,
    status: 'indexed',
    uploadedAt: 'Yesterday',
    summary:
      'SOC 2 Type II control matrix, tenant isolation rules, encryption at rest (AES-256), and zero-retention LLM inference guarantees.',
    tags: ['Security', 'Compliance', 'Demo'],
    excerpts: [
      'Tenant vector namespaces are strictly partitioned by workspace_id at the index layer; cross-tenant retrieval queries are rejected before similarity scoring.',
      'Document binaries are encrypted with envelope AES-256-GCM keys and never used for foundation model training.',
    ],
    isDemo: true,
  },
  {
    id: 'doc-3',
    name: 'Q4_Product_Strategy.docx',
    fileType: 'DOCX',
    sizeLabel: '940 KB',
    sizeBytes: 962_560,
    chunkCount: 22,
    tokenCount: 11_150,
    status: 'indexed',
    uploadedAt: '3 days ago',
    summary:
      'Product roadmap milestones for citation transparency, mobile-first knowledge capture, and interactive retrieval diagnostics.',
    tags: ['Product', 'Roadmap', 'Demo'],
    excerpts: [
      'Primary Q4 KPI: reduce time-to-verified-answer under 4.5 seconds while keeping citation precision above 94% across multi-document queries.',
      'Mobile users represent 38% of quick-lookup sessions; bottom-sheet source inspection and sticky composers are mandatory.',
    ],
    isDemo: true,
  },
  {
    id: 'doc-4',
    name: 'Customer_Onboarding_Playbook.txt',
    fileType: 'TXT',
    sizeLabel: '312 KB',
    sizeBytes: 319_488,
    chunkCount: 14,
    tokenCount: 6_850,
    status: 'indexed',
    uploadedAt: '5 days ago',
    summary:
      'Step-by-step enterprise onboarding checklist, workspace seeding guidelines, and SLA escalation paths.',
    tags: ['Operations', 'Onboarding', 'Demo'],
    excerpts: [
      'Week 1 onboarding focuses on curating the top 25 canonical PDFs and validating Top-K=5 retrieval against 15 golden evaluation questions.',
    ],
    isDemo: true,
  },
  {
    id: 'doc-5',
    name: 'API_Rate_Limits_v3.txt',
    fileType: 'TXT',
    sizeLabel: '184 KB',
    sizeBytes: 188_416,
    chunkCount: 9,
    tokenCount: 4_200,
    status: 'indexing',
    uploadedAt: 'Just now',
    summary:
      'Rate-limiting tiers, burst quotas, and retry-after header specifications for the upcoming ContextAI REST & streaming endpoints.',
    tags: ['API', 'Engineering', 'Demo'],
    excerpts: [
      'Standard workspace tier allows 120 retrieval requests per minute with burst capacity up to 200 requests using token-bucket throttling.',
    ],
    isDemo: true,
  },
]

export const SUGGESTED_QUESTIONS: string[] = [
  'How does ContextAI combine dense vectors and BM25 in hybrid retrieval?',
  'What tenant isolation and encryption controls are in the SOC 2 spec?',
  'Summarize the Q4 product KPIs for citation precision and mobile UX.',
  'What chunk size and overlap does the architecture spec recommend?',
]

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Hybrid Retrieval & Chunking Strategy',
    updatedAt: '10:42 AM',
    preview: 'Hybrid retrieval combines dense cosine similarity with BM25 via RRF...',
    isDemo: true,
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'How does ContextAI combine dense vectors and BM25, and what chunking parameters are recommended?',
        createdAt: '10:41 AM',
      },
      {
        id: 'msg-2',
        role: 'assistant',
        createdAt: '10:42 AM',
        latencyMs: 840,
        tokenUsage: { input: 1420, output: 248 },
        content: `Based on the **RAG Architecture Spec (2026)**, ContextAI uses a two-stage hybrid retrieval pipeline:

1. **Chunking Defaults**: Recursive character splitting at **512 tokens** with a **64-token overlap** preserves entity references across paragraph boundaries [1].
2. **Hybrid Scoring**: Dense semantic similarity is fused with lexical **BM25** scores using Reciprocal Rank Fusion (\`k = 60\`) before cross-encoder reranking [2].

\`\`\`ts
// Illustrative RRF fusion formula from spec
const rrfScore = (denseRank: number, bm25Rank: number, k = 60) =>
  1 / (k + denseRank) + 1 / (k + bm25Rank);
\`\`\`

Every generated claim is bound to a deterministic \`chunk_id\` so you can inspect the exact source passage [1].`,
        citations: [
          {
            id: 'cit-1',
            index: 1,
            documentId: 'doc-1',
            documentName: 'RAG_Architecture_Spec_2026.pdf',
            fileType: 'PDF',
            pageOrSection: 'Section 2.1 · Chunking',
            score: 0.94,
            chunkId: 'chunk-014',
            excerpt:
              'Chunking strategy uses recursive character splitting at 512 tokens with 64-token overlap to preserve cross-paragraph entity references and section headings.',
          },
          {
            id: 'cit-2',
            index: 2,
            documentId: 'doc-1',
            documentName: 'RAG_Architecture_Spec_2026.pdf',
            fileType: 'PDF',
            pageOrSection: 'Section 3.4 · Hybrid Fusion',
            score: 0.91,
            chunkId: 'chunk-027',
            excerpt:
              'Hybrid retrieval combines cosine similarity over dense embeddings with reciprocal rank fusion (RRF, k=60) against lexical BM25 scores before cross-encoder reranking.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'SOC 2 Tenant Isolation Controls',
    updatedAt: 'Yesterday',
    preview: 'Tenant vector namespaces are strictly partitioned by workspace_id...',
    isDemo: true,
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'What are our tenant isolation and encryption guarantees?',
        createdAt: 'Yesterday',
      },
      {
        id: 'msg-4',
        role: 'assistant',
        createdAt: 'Yesterday',
        latencyMs: 710,
        tokenUsage: { input: 980, output: 165 },
        content: `Per **Enterprise_Security_SOC2.pdf**:

- **Index-Level Isolation**: Vector namespaces are strictly partitioned by \`workspace_id\`, and cross-tenant queries are rejected prior to similarity scoring [1].
- **Encryption**: Document binaries use envelope **AES-256-GCM** encryption at rest, with zero-retention inference guarantees [1].`,
        citations: [
          {
            id: 'cit-3',
            index: 1,
            documentId: 'doc-2',
            documentName: 'Enterprise_Security_SOC2.pdf',
            fileType: 'PDF',
            pageOrSection: 'Control CC6.1 · Isolation',
            score: 0.96,
            chunkId: 'chunk-008',
            excerpt:
              'Tenant vector namespaces are strictly partitioned by workspace_id at the index layer; cross-tenant retrieval queries are rejected before similarity scoring. Document binaries are encrypted with envelope AES-256-GCM keys.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-3',
    title: 'Q4 Mobile & Citation KPIs',
    updatedAt: '3 days ago',
    preview: 'Primary Q4 KPI targets <4.5s time-to-verified-answer and 94% precision...',
    isDemo: true,
    messages: [
      {
        id: 'msg-5',
        role: 'user',
        content: 'Summarize the Q4 KPIs from the product strategy doc.',
        createdAt: '3 days ago',
      },
      {
        id: 'msg-6',
        role: 'assistant',
        createdAt: '3 days ago',
        latencyMs: 650,
        tokenUsage: { input: 860, output: 142 },
        content: `From **Q4_Product_Strategy.docx**:

| Metric | Q4 Target | Notes |
| --- | --- | --- |
| Time-to-Verified-Answer | **< 4.5s** | End-to-end retrieval + synthesis [1] |
| Citation Precision | **> 94%** | Verified against golden eval set [1] |
| Mobile Sessions | **38% share** | Bottom-sheet inspector & sticky composer [1] |`,
        citations: [
          {
            id: 'cit-4',
            index: 1,
            documentId: 'doc-3',
            documentName: 'Q4_Product_Strategy.docx',
            fileType: 'DOCX',
            pageOrSection: 'Page 4 · Q4 Objectives',
            score: 0.92,
            chunkId: 'chunk-011',
            excerpt:
              'Primary Q4 KPI: reduce time-to-verified-answer under 4.5 seconds while keeping citation precision above 94% across multi-document queries. Mobile users represent 38% of quick-lookup sessions.',
          },
        ],
      },
    ],
  },
]

export const EMBEDDING_MODELS: EmbeddingModelInfo[] = [
  {
    id: 'text-embedding-3-large',
    label: 'text-embedding-3-large',
    provider: 'OpenAI',
    dimensions: 3072,
    maxTokens: 8191,
    description: 'High-precision dense embeddings ideal for technical specs and policy documents.',
  },
  {
    id: 'voyage-3',
    label: 'voyage-3',
    provider: 'Voyage AI',
    dimensions: 1024,
    maxTokens: 32000,
    description: 'Long-context retrieval model tuned for enterprise knowledge bases and code.',
  },
  {
    id: 'bge-large-en-v1.5',
    label: 'bge-large-en-v1.5',
    provider: 'BAAI (Open)',
    dimensions: 1024,
    maxTokens: 512,
    description: 'Self-hostable open-weights embedding model for air-gapped deployments.',
  },
]

export const DEFAULT_PROMPT_TEMPLATE = `You are ContextAI, a grounded enterprise knowledge assistant.
Answer the user's question using ONLY the retrieved context below.
Cite each factual claim with [index]. If the answer is not in the context, say so clearly.

Context:
{{context}}

Question: {{question}}`

export const DEFAULT_PLAYGROUND_CONFIG: PlaygroundConfig = {
  chunkSize: 512,
  chunkOverlap: 64,
  topK: 4,
  embeddingModel: 'text-embedding-3-large',
  promptTemplate: DEFAULT_PROMPT_TEMPLATE,
}

export const DEMO_PLAYGROUND_CHUNKS: RetrievedChunk[] = [
  {
    id: 'pg-chunk-1',
    documentId: 'doc-1',
    documentName: 'RAG_Architecture_Spec_2026.pdf',
    chunkIndex: 14,
    score: 0.94,
    tokens: 412,
    matchedTerms: ['hybrid retrieval', 'BM25', 'RRF', 'dense embeddings'],
    content:
      'Hybrid retrieval combines cosine similarity over dense embeddings with reciprocal rank fusion (RRF, k=60) against lexical BM25 scores before cross-encoder reranking. This balances semantic recall with exact identifier matching.',
  },
  {
    id: 'pg-chunk-2',
    documentId: 'doc-1',
    documentName: 'RAG_Architecture_Spec_2026.pdf',
    chunkIndex: 9,
    score: 0.89,
    tokens: 386,
    matchedTerms: ['chunking', '512 tokens', 'overlap'],
    content:
      'Chunking strategy uses recursive character splitting at 512 tokens with 64-token overlap to preserve cross-paragraph entity references, code blocks, and hierarchical section headings.',
  },
  {
    id: 'pg-chunk-3',
    documentId: 'doc-2',
    documentName: 'Enterprise_Security_SOC2.pdf',
    chunkIndex: 8,
    score: 0.84,
    tokens: 340,
    matchedTerms: ['workspace_id', 'tenant', 'isolation'],
    content:
      'Tenant vector namespaces are strictly partitioned by workspace_id at the index layer; cross-tenant retrieval queries are rejected before similarity scoring or reranking occurs.',
  },
  {
    id: 'pg-chunk-4',
    documentId: 'doc-3',
    documentName: 'Q4_Product_Strategy.docx',
    chunkIndex: 11,
    score: 0.79,
    tokens: 295,
    matchedTerms: ['citation precision', '4.5 seconds', 'mobile'],
    content:
      'Primary Q4 KPI: reduce time-to-verified-answer under 4.5 seconds while keeping citation precision above 94% across multi-document queries. Mobile bottom-sheet inspection is required.',
  },
  {
    id: 'pg-chunk-5',
    documentId: 'doc-4',
    documentName: 'Customer_Onboarding_Playbook.txt',
    chunkIndex: 4,
    score: 0.73,
    tokens: 260,
    matchedTerms: ['Top-K', 'evaluation', 'PDFs'],
    content:
      'Week 1 onboarding focuses on curating the top 25 canonical PDFs and validating Top-K=5 retrieval against 15 golden evaluation questions with domain experts.',
  },
  {
    id: 'pg-chunk-6',
    documentId: 'doc-5',
    documentName: 'API_Rate_Limits_v3.txt',
    chunkIndex: 2,
    score: 0.68,
    tokens: 218,
    matchedTerms: ['retrieval', 'rate', '120'],
    content:
      'Standard workspace tier allows 120 retrieval requests per minute with burst capacity up to 200 requests using token-bucket throttling and Retry-After headers.',
  },
]

export const DEMO_WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'analyze',
    label: 'Query Analyzer',
    description: 'Rewrites query & extracts metadata filters',
    durationMs: 42,
    status: 'completed',
  },
  {
    id: 'retrieve',
    label: 'Vector + BM25',
    description: 'Fetches Top-K candidates via hybrid RRF',
    durationMs: 118,
    status: 'completed',
  },
  {
    id: 'rerank',
    label: 'Cross-Encoder',
    description: 'Scores semantic relevance & prunes noise',
    durationMs: 94,
    status: 'completed',
  },
  {
    id: 'context',
    label: 'Context Builder',
    description: 'Packs prompt within token budget',
    durationMs: 18,
    status: 'completed',
  },
  {
    id: 'synthesize',
    label: 'Grounded LLM',
    description: 'Streams answer with [index] citations',
    durationMs: 490,
    status: 'completed',
  },
]

export const DEFAULT_USER_SETTINGS: UserSettings = {
  profile: {
    name: 'Aarav Mehta',
    email: 'aarav@contextai.demo',
    role: 'Principal AI Architect',
    workspaceName: 'ContextAI Engineering',
  },
  ai: {
    preferredModel: 'Gemini 2.5 Pro (Demo)',
    temperature: 0.2,
    strictCitations: true,
    streamResponses: true,
  },
  ragDefaults: {
    chunkSize: 512,
    chunkOverlap: 64,
    topK: 4,
    embeddingModel: 'text-embedding-3-large',
  },
  appearance: {
    density: 'comfortable',
    reducedMotion: false,
  },
}
