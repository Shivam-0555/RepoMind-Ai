
import { QdrantClient } from "@qdrant/js-client-rest";
import { createHash } from "crypto";

const client = new QdrantClient({
  url: "http://localhost:6333"
});

const COLLECTION_NAME = "repomind_codebase";
const VECTOR_SIZE = 384;

// Create a stable UUID from chunk ID
function createPointId(id: string): string {
  const hash = createHash("sha256")
    .update(id)
    .digest("hex")
    .slice(0, 32);

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    "5" + hash.slice(13, 16),
    "a" + hash.slice(17, 20),
    hash.slice(20, 32)
  ].join("-");
}

// Create collection if it doesn't exist
export async function createCollection() {
  const exists = await client.collectionExists(
    COLLECTION_NAME
  );

  if (exists.exists) {
    console.log("Qdrant collection already exists!");
    return;
  }

  await client.createCollection(COLLECTION_NAME, {
    vectors: {
      size: VECTOR_SIZE,
      distance: "Cosine"
    }
  });

  console.log("Qdrant collection created!");
}

// Store embeddings in Qdrant
export async function storeEmbeddings(
  embeddings: {
    id: string;
    path: string;
    content: string;
    vector: number[];
  }[]
) {
  if (embeddings.length === 0) {
    console.log("No embeddings to store.");
    return;
  }

  await createCollection();

  await client.upsert(COLLECTION_NAME, {
    wait: true,
    points: embeddings.map((item) => ({
      id: createPointId(item.id),
      vector: item.vector,
      payload: {
        chunkId: item.id,
        path: item.path,
        content: item.content
      }
    }))
  });

  console.log(`${embeddings.length} embeddings stored in Qdrant!`);
}
