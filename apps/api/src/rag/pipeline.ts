import { ragGraph } from "./graph.js";

export async function generateAnswer(
  question: string,
  topK: number = 3
) {
  const start = performance.now();

  const result = await ragGraph.invoke({
    question,
    topK,
    chunks: [],
    answer: "",
    relevant: false,
    tokenUsage: null,
    tokenBudget: null,
    workflow: []
  });

  const citations = result.relevant
    ? result.chunks.map((chunk, index) => ({
        index: index + 1,
        chunkId: chunk.id,
        documentId: chunk.metadata.documentId,
        source: chunk.metadata.source,
        chunkIndex: chunk.metadata.chunkIndex,
        score: chunk.score,
        excerpt: chunk.text
      }))
    : [];

  return {
    answer: result.answer,
    citations,

    retrievedCount: result.chunks.length,
    highestScore: result.chunks[0]?.score ?? 0,

    relevant: result.relevant,
    workflow: result.workflow,

    generationSkipped:
      !result.workflow.includes("generate"),

    tokenUsage: result.tokenUsage,

    latencyMs: Math.round(
      performance.now() - start
    ),
    tokenBudget: result.tokenBudget
  ? {
      estimatedInputTokens:
        result.tokenBudget.estimatedInputTokens,

      estimatedContextTokens:
        result.tokenBudget.estimatedContextTokens,

      inputBudget:
        result.tokenBudget.inputBudget,

      reservedOutputTokens:
        result.tokenBudget.reservedOutputTokens,

      droppedChunks:
        result.tokenBudget.droppedChunks,

      budgetUtilization:
        result.tokenBudget.budgetUtilization
    }
  : null,
    
  };
}