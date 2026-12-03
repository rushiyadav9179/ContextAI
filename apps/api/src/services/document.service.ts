import { PDFParse } from "pdf-parse";
import { extname } from "node:path";

export async function extractText(
  file: Express.Multer.File
): Promise<string> {

  const extension = extname(file.originalname).toLowerCase();

  let text = "";

  if (extension === ".pdf") {

    const parser = new PDFParse({
      data: new Uint8Array(file.buffer)
    });

    try {
      const result = await parser.getText();
      text = result.text;
    } finally {
      await parser.destroy();
    }

  } else if (extension === ".txt") {

    text = file.buffer.toString("utf-8");

  } else {
    throw new Error("Unsupported file type");
  }

  text = text.trim();

  if (!text) {
    throw new Error("No readable text found in document");
  }

  return text;
}