
import { askRepoMind } from "../services/rag.service";

async function testRAG() {
  try {
    const question =
      "Where is user authentication implemented in this repository?";

    console.log("\nQuestion:", question);

    const result = await askRepoMind(question);

    console.log("\n========== RepoMind AI Answer ==========\n");

    console.log(result.answer);

    console.log("\n========== Source References ==========\n");

    console.log(result.sources);

  } catch (error) {
    console.error("RAG test failed:", error);
  }
}

testRAG();
