import {
  generateEmbeddings,
  generateQueryEmbedding
} from "./embeddings.js";

import {
  cosineSimilarity
} from "./similarity.js";

async function main() {

  const documents = [
    "Java is an object-oriented programming language.",
    "Node.js is used for backend development.",
    "MongoDB is a NoSQL database.",
    "Mango is a sweet tropical fruit.",
    "RAG combines retrieval with AI generation."
  ];

  const query = "Which programming language supports OOP?";

  const vectors = await generateEmbeddings(documents);

  const queryVector =
    await generateQueryEmbedding(query);

  console.log("Query:", query);

  console.log("Vector dimensions:", queryVector.length);

  console.log(
    "First 5 vector values:",
    queryVector.slice(0, 5)
  );

  const results = documents.map((text, index) => ({
    text,
    score: cosineSimilarity(
      queryVector,
      vectors[index]
    )
  }));

  results.sort((a, b) => b.score - a.score);

  console.table(results.map(result => ({
    text: result.text,
    score: result.score.toFixed(4)
  })));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});