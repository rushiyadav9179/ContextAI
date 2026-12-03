import { supabase } from "../config/supabase.js";

export interface VectorDocument {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    documentId: string;
    source: string;
    chunkIndex: number;
  };
}

export interface RetrievedDocument {
  id: string;
  text: string;
  score: number;
  metadata: {
    documentId: string;
    source: string;
    chunkIndex: number;
  };
}

interface MatchedChunk {
  id: string;
  document_id: string;
  source: string;
  content: string;
  chunk_index: number;
  similarity: number;
}

// Store chunks and embeddings
export async function addVectors(
  documents: VectorDocument[]
) {
  const rows = documents.map(doc => ({
    id: doc.id,
    document_id: doc.metadata.documentId,
    content: doc.text,
    chunk_index: doc.metadata.chunkIndex,
    embedding: doc.embedding
  }));

  const { error } = await supabase
    .from("document_chunks")
    .insert(rows);

  if (error) {
    throw error;
  }
}

// Search using PostgreSQL cosine similarity
export async function searchVectors(
  queryVector: number[],
  topK: number = 3
): Promise<RetrievedDocument[]> {

  const { data, error } = await supabase.rpc(
    "match_chunks",
    {
      query_embedding: queryVector,
      match_count: topK
    }
  );

  if (error) {
    throw error;
  }

  return ((data ?? []) as MatchedChunk[]).map(row => ({
    id: row.id,
    text: row.content,
    score: row.similarity,
    metadata: {
      documentId: row.document_id,
      source: row.source,
      chunkIndex: row.chunk_index
    }
  }));
}

// Count stored vectors
export async function getVectorCount(): Promise<number> {

  const { count, error } = await supabase
    .from("document_chunks")
    .select("id", {
      count: "exact",
      head: true
    });

  if (error) {
    throw error;
  }

  return count ?? 0;
}