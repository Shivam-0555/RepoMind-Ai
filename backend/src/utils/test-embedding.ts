
import { generateEmbedding } from "../services/embedding.service";

async function testEmbedding() {
  try {
    const text = "function add(a, b) { return a + b; }";

    console.log("Generating embedding...");

    const vector = await generateEmbedding(text);

    console.log("Embedding generated!");
    console.log("Vector dimensions:", vector.length);
    console.log("First 10 values:", vector.slice(0, 10));

  } catch (error) {
    console.error("Embedding failed:", error);
  }
}

testEmbedding();
