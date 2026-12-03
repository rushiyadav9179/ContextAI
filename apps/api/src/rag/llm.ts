import "dotenv/config";

import { ChatGoogleGenerativeAI }
  from "@langchain/google-genai";

export const llm = new ChatGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY,
  model: process.env.LLM_MODEL
    || "gemini-3.5-flash-lite",

  temperature: 0.2,
  maxOutputTokens: 1024,
  maxRetries: 2
});