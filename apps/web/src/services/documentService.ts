import { env } from '@/lib/env'

export interface ApiDocument {
  id: string
  name: string
  file_type: string
  size_bytes: number
  character_count: number
  chunk_count: number
  created_at: string
}

export interface ApiChunk {
  id: string
  content: string
  chunk_index: number
}

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {

  const response = await fetch(
  `${env.apiBaseUrl}${url}`,
  options
)

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Document operation failed'
    )
  }

  return data as T
}

// List documents
export async function listDocuments() {

  const result = await request<{
    documents: ApiDocument[]
  }>('/api/documents')

  return result.documents
}

// Upload document
export async function uploadDocument(file: File) {

  const formData = new FormData()

  formData.append('file', file)

  return request('/api/documents/upload', {
    method: 'POST',
    body: formData
  })
}

// Preview document
export async function previewDocument(id: string) {

  return request<{
    document: ApiDocument
    chunks: ApiChunk[]
  }>(`/api/documents/${id}`)
}

// Delete document
export async function deleteDocument(id: string) {

  return request(`/api/documents/${id}`, {
    method: 'DELETE'
  })
}