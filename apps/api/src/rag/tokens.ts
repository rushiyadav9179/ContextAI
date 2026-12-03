import type { retrieveDocuments } from "./retrieval.js";
import { ragPrompt } from "./prompt.js";

type RetrievedChunk =
  Awaited<ReturnType<typeof retrieveDocuments>>[number];

export const MAX_INPUT_TOKENS = 2048;
export const MAX_OUTPUT_TOKENS = 1024;

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function buildContext(chunks: RetrievedChunk[]) {
  return chunks.map((chunk, index) =>
    `[${index + 1}]
Source: ${chunk.metadata.source}
Content: ${chunk.text}`
  ).join("\n\n");
}

async function estimatePromptTokens(
  context: string,
  question: string
) {
  const messages = await ragPrompt.formatMessages({
    context,
    question
  });

  const content = messages
    .map(message => String(message.content))
    .join("\n");

  // Include a small allowance for message overhead
  return estimateTokens(content) + 20;
}

export async function optimizeContext(
  chunks: RetrievedChunk[],
  question: string
) {
  const selectedChunks: RetrievedChunk[] = [];

  for (const chunk of chunks) {

    const candidate = [...selectedChunks, chunk];

    const context = buildContext(candidate);

    const estimated = await estimatePromptTokens(
      context,
      question
    );

    if (estimated <= MAX_INPUT_TOKENS) {
      selectedChunks.push(chunk);
    }
  }

  const context = buildContext(selectedChunks);

  const estimatedInputTokens =
    await estimatePromptTokens(context, question);

  return {
    chunks: selectedChunks,
    context,
    estimatedInputTokens,
    estimatedContextTokens: estimateTokens(context),
    inputBudget: MAX_INPUT_TOKENS,
    reservedOutputTokens: MAX_OUTPUT_TOKENS,
    droppedChunks: chunks.length - selectedChunks.length,
    budgetUtilization: Number(
      (estimatedInputTokens / MAX_INPUT_TOKENS * 100)
        .toFixed(2)
    )
  };
}