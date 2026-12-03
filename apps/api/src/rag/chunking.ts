import { RecursiveCharacterTextSplitter }
  from "@langchain/textsplitters";

export async function createChunks(
  text: string,
  documentName: string
) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
    separators: ["\n\n", "\n", " ", ""]
  });

  const chunks = await splitter.splitText(text);

  return chunks.map((chunk, index) => ({
    id: index + 1,
    text: chunk,
    characterCount: chunk.length,
    metadata: {
      source: documentName,
      chunkIndex: index
    }
  }));
}