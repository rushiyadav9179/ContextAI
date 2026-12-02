export type DocumentFileType = 'PDF' | 'TXT' | 'DOCX'

export type DocumentStatus = 'uploading' | 'chunking' | 'indexing' | 'indexed' | 'error'

export interface DocumentItem {
  id: string
  name: string
  fileType: DocumentFileType
  sizeLabel: string
  sizeBytes: number
  chunkCount: number
  tokenCount: number
  status: DocumentStatus
  uploadedAt: string
  summary: string
  tags: string[]
  excerpts: string[]
  isDemo: boolean
}

export interface Citation {
  id: string
  index: number
  documentId: string
  documentName: string
  fileType: DocumentFileType
  pageOrSection: string
  score: number
  excerpt: string
  chunkId: string
}

export interface ChatAttachment {
  id: string
  name: string
  fileType: DocumentFileType
  sizeLabel: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  citations?: Citation[]
  attachments?: ChatAttachment[]
  latencyMs?: number
  tokenUsage?: {
    input: number
    output: number
  }
  isError?: boolean
}

export interface Conversation {
  id: string
  title: string
  updatedAt: string
  preview: string
  messages: ChatMessage[]
  isDemo: boolean
}

export type EmbeddingModelId =
  | 'text-embedding-3-large'
  | 'voyage-3'
  | 'bge-large-en-v1.5'

export interface EmbeddingModelInfo {
  id: EmbeddingModelId
  label: string
  provider: string
  dimensions: number
  maxTokens: number
  description: string
}

export interface PlaygroundConfig {
  chunkSize: number
  chunkOverlap: number
  topK: number
  embeddingModel: EmbeddingModelId
  promptTemplate: string
}

export interface RetrievedChunk {
  id: string
  documentId: string
  documentName: string
  chunkIndex: number
  score: number
  tokens: number
  content: string
  matchedTerms: string[]
}

export interface WorkflowStage {
  id: string
  label: string
  description: string
  durationMs: number
  status: 'idle' | 'running' | 'completed'
}

export interface UserSettings {
  profile: {
    name: string
    email: string
    role: string
    workspaceName: string
  }
  ai: {
    preferredModel: string
    temperature: number
    strictCitations: boolean
    streamResponses: boolean
  }
  ragDefaults: {
    chunkSize: number
    chunkOverlap: number
    topK: number
    embeddingModel: EmbeddingModelId
  }
  appearance: {
    density: 'comfortable' | 'compact'
    reducedMotion: boolean
  }
}

export interface HealthStatus {
  status: 'healthy' | 'unreachable'
  service: string
  checkedAt: string
  latencyMs?: number
}
