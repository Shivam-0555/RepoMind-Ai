
import { fetchRepositoryFiles } from "./github.service";
import { chunkFiles } from "./chunking.service";

export async function processRepository(repoUrl: string) {
  // Step 1: Fetch actual repository files
  const repositoryData = await fetchRepositoryFiles(repoUrl);

  // Step 2: Prepare files for chunking
  const files = repositoryData.files.map((file) => ({
    path: file.path,
    content: file.content
  }));

  // Step 3: Convert files into chunks
  const chunks = chunkFiles(files);

  // Step 4: Return processing result
  return {
    repository: repositoryData.repository,
    totalFiles: repositoryData.totalFiles,
    processedFiles: repositoryData.processedFiles,
    totalChunks: chunks.length,
    chunks
  };
}
