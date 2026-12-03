import { Router } from "express";
import { z } from "zod";

import { retrieveDocuments }
  from "../rag/retrieval.js";

import { getVectorCount }
  from "../rag/vector-store.js";

const router = Router();

const searchSchema = z.object({
  query: z.string().trim().min(1).max(2000),
  topK: z.number().int().min(1).max(10).default(3)
});

router.post("/", async (req, res) => {
  const validation = searchSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid query or topK value"
    });
  }

  try {
    const { query, topK } = validation.data;

    const start = performance.now();

    const results = await retrieveDocuments(
      query,
      topK
    );

    const latencyMs = Math.round(
      performance.now() - start
    );

    return res.json({
      success: true,
      query,
      topK,
      totalStoredVectors: await getVectorCount(),
      retrievedCount: results.length,
      latencyMs,
      results
    });

  } catch (error) {
    console.error("Retrieval failed:", error);

    return res.status(500).json({
      success: false,
      message: "Retrieval failed"
    });
  }
});

export default router;