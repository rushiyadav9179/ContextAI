import { Router } from "express";
import { z } from "zod";

import { generateAnswer }
  from "../rag/pipeline.js";

const router = Router();

const chatSchema = z.object({
  question: z.string().trim().min(1).max(2000),

  topK: z.number().int().min(1).max(10)
    .default(3)
});

router.post("/", async (req, res) => {

  const validation =
    chatSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid question or topK"
    });
  }

  try {
    const { question, topK } = validation.data;

    const result = await generateAnswer(
      question,
      topK
    );

    return res.json({
      success: true,
      question,
      ...result
    });

  } catch (error) {
    console.error("RAG generation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate answer"
    });
  }
});

export default router;