
import { pipeline } from "@huggingface/transformers";

let extractor: any = null;

// Load model only once
async function getExtractor() {
  if (!extractor) {
    console.log("Loading embedding model...");

    extractor = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );

    console.log("Embedding model loaded!");
  }

  return extractor;
}

// Convert text into a numerical vector
export async function generateEmbedding(text: string) {
  const model = await getExtractor();

  const output = await model(text, {
    pooling: "mean",
    normalize: true
  });

  return Array.from(output.data) as number[];
}

// Generate embeddings for multiple chunks
export async function generateChunkEmbeddings(
  chunks: { id: string; content: string; path: string }[]
) {
  const results = [];

  for (const chunk of chunks) {
    const vector = await generateEmbedding(chunk.content);

    results.push({
      id: chunk.id,
      path: chunk.path,
      content: chunk.content,
      vector
    });
  }

  return results;
}
