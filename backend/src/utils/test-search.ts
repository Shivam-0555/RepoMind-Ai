
import { searchCode } from "../services/search.service";

async function testSearch() {
  try {
    console.log("Starting RepoMind AI Semantic Search...\n");

    const query = "Where is the login authentication implemented?";

    console.log("User Question:", query);
    console.log("\nSearching relevant code...\n");

    const results = await searchCode(query, 5);

    console.log("Search Results:", results.length);

    results.forEach((result, index) => {
      console.log(`\nResult ${index + 1}`);
      console.log("File:", result.path);
      console.log("Chunk ID:", result.chunkId);
      console.log("Similarity Score:", result.score);
      console.log("Code:\n", result.content);
    });

  } catch (error) {
    console.error("Search test failed:", error);
  }
}

testSearch();
