
import { searchCode } from "./search.service";
import { generateAnswer } from "./llm.service";

export async function askRepoMind(question: string) {
  try {
    console.log("\nStarting RepoMind RAG pipeline...");

    // Step 1: Retrieve relevant code
    const searchResults = await searchCode(question, 5);

    if (searchResults.length === 0) {
      return {
        answer: "No relevant code found in this repository.",
        sources: []
      };
    }

    console.log(`Retrieved ${searchResults.length} code chunks.`);

    // Step 2: Generate answer using retrieved context
    const contextChunks = searchResults.map((result) => ({
  path: typeof result.path === "string" ? result.path : "Unknown",
  content: typeof result.content === "string" ? result.content : "",
  score: typeof result.score === "number" ? result.score : undefined
}));

const answer = await generateAnswer(question, contextChunks);

    // Step 3: Return answer and source references
    const uniqueSources = new Map();

for (const result of searchResults) {
  if (!result.path) continue;

  const existing = uniqueSources.get(result.path);

  if (!existing || result.score > existing.score) {
    uniqueSources.set(result.path, {
      path: result.path,
      chunkId: result.chunkId,
      score: result.score
    });
  }
}

const sources = Array.from(uniqueSources.values());

    return {
      answer,
      sources
    };

  } catch (error) {
    console.error("RepoMind RAG failed:", error);
    throw error;
  }
}
