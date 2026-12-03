import { generateQueryEmbedding }
  from "./embeddings.js";

import { searchVectors }
  from "./vector-store.js";

export async function retrieveDocuments(
  query: string,
  topK: number = 3
) {
  const embeddingStart = performance.now();

  const queryVector =
    await generateQueryEmbedding(query);

  console.log(
    "[PERF] Query embedding:",
    Math.round(performance.now() - embeddingStart),
    "ms"
  );

  const searchStart = performance.now();

  const results = await searchVectors(
    queryVector,
    topK
  );

  console.log(
    "[PERF] Supabase vector search:",
    Math.round(performance.now() - searchStart),
    "ms"
  );

  return results;
}