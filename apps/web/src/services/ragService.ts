import { env } from '@/lib/env'

export interface ApiCitation {
  index: number
  chunkId: string
  documentId: string
  source: string
  chunkIndex: number
  score: number
  excerpt: string
}

export interface RagResponse {
  success: boolean
  question: string
  answer: string
  citations: ApiCitation[]
  retrievedCount: number
  highestScore: number
  relevant: boolean
  workflow: string[]
  generationSkipped: boolean
  latencyMs: number

  tokenUsage: {
    input_tokens: number
    output_tokens: number
    total_tokens: number
  } | null

  tokenBudget: {
    estimatedInputTokens: number
    estimatedContextTokens: number
    inputBudget: number
    reservedOutputTokens: number
    droppedChunks: number
    budgetUtilization: number
  } | null
}

export interface SearchResult {
  id: string
  text: string
  score: number

  metadata: {
    documentId: string
    source: string
    chunkIndex: number
  }
}

export interface SearchResponse {
  success: boolean
  query: string
  topK: number
  totalStoredVectors: number
  retrievedCount: number
  latencyMs: number
  results: SearchResult[]
}

// Common API request function
async function request<T>(
  endpoint: string,
  body: object
): Promise<T> {

  const response = await fetch(`${env.apiBaseUrl}${endpoint}`, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify(body)
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'API request failed'
    )
  }

  return data as T
}

// Full RAG pipeline
export async function askQuestion(
  question: string,
  topK: number = 3
): Promise<RagResponse> {

  return request<RagResponse>('/api/chat', {
    question,
    topK
  })
}

// Vector search only
export async function searchKnowledge(
  query: string,
  topK: number = 3
): Promise<SearchResponse> {

  return request<SearchResponse>('/api/search', {
    query,
    topK
  })
}