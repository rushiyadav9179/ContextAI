import {
  Annotation,
  StateGraph,
  START,
  END
} from "@langchain/langgraph";

import { retrieveDocuments } from "./retrieval.js";
import { ragPrompt } from "./prompt.js";
import { llm } from "./llm.js";
import { optimizeContext } from "./tokens.js";

type RetrievedChunk =
  Awaited<ReturnType<typeof retrieveDocuments>>[number];

// 1. Define shared graph state
const GraphState = Annotation.Root( {
  question: Annotation<string>(),
  topK: Annotation<number>(),
  chunks: Annotation<RetrievedChunk[]>(),
  answer: Annotation<string>(),
  relevant: Annotation<boolean>(),
  tokenBudget: Annotation<
  Awaited<ReturnType<typeof optimizeContext>> | null
>(),
  tokenUsage: Annotation<{
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  } | null>(),
  workflow: Annotation<string[]>()
});

type State = typeof GraphState.State;

const RELEVANCE_THRESHOLD = 0.55;

// 2. Retrieve node
async function retrieveNode(state: State) {

  const chunks = await retrieveDocuments(
    state.question,
    state.topK
  );

  return {
    chunks,
    workflow: ["retrieve"]
  };
}

// 3. Evaluate node
function evaluateNode(state: State) {

  const highestScore = state.chunks[0]?.score ?? 0;

  return {
    relevant: highestScore >= RELEVANCE_THRESHOLD,
    workflow: [...state.workflow, "evaluate"]
  };
}

// 4. Generate node
async function generateNode(state: State) {

  // Optimize retrieved context
  const optimized = await optimizeContext(
    state.chunks,
    state.question
  );

  // Avoid generation when no context fits
  if (optimized.chunks.length === 0) {
    return {
      answer: "No retrieved context fits the input budget.",
      chunks: [],
      tokenUsage: null,
      tokenBudget: optimized,
      workflow: [
        ...state.workflow,
        "optimize",
        "abstain"
      ]
    };
  }

  // Create LangChain pipeline
  const chain = ragPrompt.pipe(llm);

  // Generate answer using optimized context
  const generationStart = performance.now();

const response = await chain.invoke({
  context: optimized.context,
  question: state.question
});

console.log(
  "[PERF] Gemini generation:",
  Math.round(performance.now() - generationStart),
  "ms"
);

  const answer =
    typeof response.content === "string"
      ? response.content
      : response.content.map(block =>
          typeof block === "string"
            ? block
            : block.type === "text"
              ? block.text
              : ""
        ).join("");

  return {
    answer,
    chunks: optimized.chunks,
    tokenUsage: response.usage_metadata ?? null,
    tokenBudget: optimized,
    workflow: [
      ...state.workflow,
      "optimize",
      "generate"
    ]
  };
}

// 5. Abstain node
function abstainNode(state: State) {

  return {
    answer: state.chunks.length === 0
      ? "Please upload a document first."
      : "I could not find enough information in the uploaded documents.",

    tokenUsage: null,
    workflow: [...state.workflow, "abstain"]
  };
}

// 6. Conditional routing
function decideNextNode(state: State) {
  return state.relevant ? "generate" : "abstain";
}

// 7. Build and compile graph
export const ragGraph = new StateGraph(GraphState)

  .addNode("retrieve", retrieveNode)
  .addNode("evaluate", evaluateNode)
  .addNode("generate", generateNode)
  .addNode("abstain", abstainNode)

  .addEdge(START, "retrieve")
  .addEdge("retrieve", "evaluate")

  .addConditionalEdges(
    "evaluate",
    decideNextNode,
    ["generate", "abstain"]
  )

  .addEdge("generate", END)
  .addEdge("abstain", END)

  .compile();