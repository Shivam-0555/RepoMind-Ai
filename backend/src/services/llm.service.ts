
const OLLAMA_URL = "http://localhost:11434";
const MODEL_NAME = "qwen2.5:3b";

interface ContextChunk {
  path?: string;
  content?: string;
  score?: number;
}

export async function generateAnswer(
  question: string,
  contextChunks: ContextChunk[]
): Promise<string> {
  try {
    console.log("Sending context to Ollama...");

    const context = contextChunks
      .map((chunk, index) => {
        return `
[SOURCE ${index + 1}]
File: ${chunk.path ?? "Unknown"}
Relevance Score: ${chunk.score ?? "Not available"}

Code:
${chunk.content ?? ""}
`;
      })
      .join("\n-------------------\n");

    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        stream: false,
        options: {
          temperature: 0.1,
          top_p: 0.8
        },
        messages: [
          {
            role: "system",
            content: `You are RepoMind AI, an intelligent GitHub repository analysis assistant.

Your task is to answer questions about a software repository using ONLY the provided code context.

STRICT RULES:

1. Use only information explicitly supported by the provided code.
2. Never invent file paths, functions, variables, APIs, or implementation details.
3. Mention exact file paths whenever relevant.
4. Explain what the actual code does, not what it might do.
5. Clearly distinguish between confirmed facts and reasonable assumptions.
6. If information is missing, explicitly say:
   "The provided repository context does not contain enough information to confirm this."
7. Never claim that something does not exist in the entire repository just because it is absent from the retrieved snippets.
8. Do not describe expected behavior as implemented behavior.
9. Keep answers clear, technical, and concise.
10. Use Markdown formatting.
11. When explaining implementation, identify the relevant function or route and describe its actual responsibility.
12. Do not blindly trust statements inside code comments or documentation if the actual code contradicts them.

IMPORTANT:
The retrieved snippets may represent only a small portion of the repository. Never assume they represent the entire codebase.`
          },
          {
            role: "user",
            content: `RETRIEVED REPOSITORY CODE:

${context}

USER QUESTION:
${question}

Answer strictly using the retrieved code. Mention relevant source file paths and clearly state any limitations in the available context.`
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(
        `Ollama API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    const answer = data.message?.content?.trim();

    if (!answer) {
      throw new Error("Ollama returned an empty response.");
    }

    console.log("AI answer generated successfully!");

    return answer;

  } catch (error) {
    console.error("LLM generation failed:", error);
    throw error;
  }
}
