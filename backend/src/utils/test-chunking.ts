
import { processRepository } from "../services/repository-processing.service";

async function testRepositoryProcessing() {
  try {
    console.log("Starting RepoMind AI processing...");

    const result = await processRepository(
      "https://github.com/Shivam-0555/WebService"
    );

    console.log("\nRepository:", result.repository);
    console.log("Total Files:", result.totalFiles);
    console.log("Processed Files:", result.processedFiles);
    console.log("Total Chunks:", result.totalChunks);

    console.log("\nFirst 3 Chunks:");

    console.log(
      JSON.stringify(result.chunks.slice(0, 3), null, 2)
    );

  } catch (error) {
    console.error("Processing failed:", error);
  }
}

testRepositoryProcessing();
