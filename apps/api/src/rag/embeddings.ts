import "dotenv/config";

import { GoogleGenerativeAIEmbeddings }
  from "@langchain/google-genai";

const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GOOGLE_API_KEY,
  model: process.env.EMBEDDING_MODEL
    || "gemini-embedding-001"
});

export async function generateEmbeddings(
  texts: string[]
): Promise<number[][]> {

  return await embeddings.embedDocuments(texts);
}

export async function generateQueryEmbedding(
  query: string
): Promise<number[]> {

  return await embeddings.embedQuery(query);
}