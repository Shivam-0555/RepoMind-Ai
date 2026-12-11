
import { processRepository } from "../services/repository-processing.service";
import { generateChunkEmbeddings } from "../services/embedding.service";
import { storeEmbeddings } from "../services/qdrant.service";

async function testQdrant() {
  try {
    console.log("Starting RepoMind AI pipeline...\n");

    // Step 1: Fetch and chunk repository
    const repositoryData = await processRepository(
      "https://github.com/Shivam-0555/WebService"
    );

    console.log("Repository:", repositoryData.repository);
    console.log("Total Chunks:", repositoryData.totalChunks);

    // Step 2: Generate embeddings
    console.log("\nGenerating embeddings...");

    const embeddings = await generateChunkEmbeddings(
      repositoryData.chunks
    );

    console.log("Embeddings generated:", embeddings.length);

    // Step 3: Store embeddings in Qdrant
    console.log("\nStoring embeddings in Qdrant...");

    await storeEmbeddings(embeddings);

    console.log("\nRepoMind AI pipeline completed!");

  } catch (error) {
    console.error("Pipeline failed:", error);
  }
}

testQdrant();
