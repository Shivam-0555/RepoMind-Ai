
import { QdrantClient } from "@qdrant/js-client-rest";
import { generateEmbedding } from "./embedding.service";

const client = new QdrantClient({
  url: "http://localhost:6333"
});

const COLLECTION_NAME = "repomind_codebase";

export async function searchCode(
  query: string,
  limit: number = 5
) {
  try {
    console.log("Generating query embedding...");

    const queryVector = await generateEmbedding(query);

    console.log("Searching Qdrant...");

    const response = await client.query(COLLECTION_NAME, {
      query: queryVector,
      limit,
      with_payload: true
    });

    return response.points.map((result) => ({
      score: result.score,
      chunkId: result.payload?.chunkId,
      path: result.payload?.path,
      content: result.payload?.content
    }));

  } catch (error) {
    console.error("Semantic search failed:", error);
    throw error;
  }
}
