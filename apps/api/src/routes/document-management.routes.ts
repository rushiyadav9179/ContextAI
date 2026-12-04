import { Router } from "express";
import { z } from "zod";
import { supabase } from "../config/supabase.js";
import { restrictDemoMode } from "../middleware/demo.middleware.js";

const router = Router();

// 1. List all documents
router.get("/", async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      documents: data ?? []
    });

  } catch (error) {
    console.error("List documents failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load documents"
    });
  }
});

// 2. Preview document and chunks
router.get("/:id", async (req, res) => {

  const parsed = z.string().uuid().safeParse(req.params.id);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }

  try {
    const { data: document, error: documentError } =
      await supabase
        .from("documents")
        .select("*")
        .eq("id", parsed.data)
        .maybeSingle();

    if (documentError) throw documentError;

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    const { data: chunks, error: chunkError } =
      await supabase
        .from("document_chunks")
        .select("id, content, chunk_index")
        .eq("document_id", parsed.data)
        .order("chunk_index", { ascending: true });

    if (chunkError) throw chunkError;

    return res.json({
      success: true,
      document,
      chunks: chunks ?? []
    });

  } catch (error) {
    console.error("Document preview failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to preview document"
    });
  }
});

// 3. Delete document
router.delete("/:id", restrictDemoMode, async (req, res) => {

  const parsed = z.string().uuid().safeParse(req.params.id);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }

  try {
    const { data, error } = await supabase
      .from("documents")
      .delete()
      .eq("id", parsed.data)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    return res.json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    console.error("Document deletion failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete document"
    });
  }
});

export default router;