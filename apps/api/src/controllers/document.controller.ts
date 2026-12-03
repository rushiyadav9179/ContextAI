import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";

import { supabase } from "../config/supabase.js";
import { extractText } from "../services/document.service.js";
import { createChunks } from "../rag/chunking.js";
import { generateEmbeddings } from "../rag/embeddings.js";
import { addVectors, getVectorCount } from "../rag/vector-store.js";

export async function uploadDocument(
  req: Request,
  res: Response
) {
  let insertedDocumentId: string | null = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file"
      });
    }

    const documentId = randomUUID();

    // 1. Extract text
    const text = await extractText(req.file);

    // 2. Generate chunks
    const chunks = await createChunks(
      text,
      req.file.originalname
    );

    if (chunks.length > 100) {
      return res.status(413).json({
        success: false,
        message: "Document exceeds the 100 chunk limit"
      });
    }

    // 3. Generate embeddings
    const vectors = await generateEmbeddings(
      chunks.map(chunk => chunk.text)
    );

    if (
      vectors.length !== chunks.length ||
      vectors.some(vector => vector.length !== 3072)
    ) {
      throw new Error("Invalid embedding dimensions");
    }

    // 4. Store document metadata
    const { error: documentError } = await supabase
      .from("documents")
      .insert({
        id: documentId,
        name: req.file.originalname,
        file_type: req.file.mimetype,
        size_bytes: req.file.size,
        character_count: text.length,
        chunk_count: chunks.length
      });

    if (documentError) {
      throw documentError;
    }

    insertedDocumentId = documentId;

    // 5. Prepare vector documents
    const vectorDocuments = chunks.map(
      (chunk, index) => ({
        id: randomUUID(),
        text: chunk.text,
        embedding: vectors[index],
        metadata: {
          documentId,
          source: req.file!.originalname,
          chunkIndex: index
        }
      })
    );

    // 6. Store embeddings permanently
    await addVectors(vectorDocuments);

    // Indexing is complete
    insertedDocumentId = null;

    const totalStoredVectors = await getVectorCount()
      .catch(error => {
        console.error("Vector count failed:", error);
        return null;
      });

    return res.status(200).json({
      success: true,
      message: "Document indexed successfully",
      document: {
        id: documentId,
        name: req.file.originalname,
        size: req.file.size,
        characterCount: text.length,
        chunkCount: chunks.length,
        chunkSize: 500,
        chunkOverlap: 100,
        embeddingDimensions: vectors[0]?.length || 0,
        chunks
      },
      totalStoredVectors
    });

  } catch (error) {

    // Clean up incomplete document records
    if (insertedDocumentId) {
      try {
        const { error: cleanupError } = await supabase
          .from("documents")
          .delete()
          .eq("id", insertedDocumentId);

        if (cleanupError) {
          console.error("Cleanup failed:", cleanupError);
        }
      } catch (cleanupError) {
        console.error("Cleanup failed:", cleanupError);
      }
    }

    console.error("Document indexing failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to index document"
    });
  }
}