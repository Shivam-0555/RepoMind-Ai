
export interface CodeFile {
  path: string;
  content: string;
}

export interface CodeChunk {
  id: string;
  path: string;
  chunkIndex: number;
  startLine: number;
  endLine: number;
  content: string;
}

const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 200;

export function chunkFiles(files: CodeFile[]): CodeChunk[] {
  const allChunks: CodeChunk[] = [];

  for (const file of files) {
    const lines = file.content.split("\n");

    let start = 0;
    let chunkIndex = 0;

    while (start < lines.length) {
      let end = start;
      let currentSize = 0;

      while (end < lines.length) {
        const lineSize = lines[end].length + 1;

        if (
          currentSize + lineSize > CHUNK_SIZE &&
          end > start
        ) {
          break;
        }

        currentSize += lineSize;
        end++;
      }

      const content = lines.slice(start, end).join("\n");

      if (content.trim()) {
        allChunks.push({
          id: `${file.path}-${chunkIndex}`,
          path: file.path,
          chunkIndex,
          startLine: start + 1,
          endLine: end,
          content
        });

        chunkIndex++;
      }

      if (end >= lines.length) {
        break;
      }

      // Keep overlapping lines for context
      let overlapSize = 0;
      let nextStart = end;

      while (nextStart > start && overlapSize < CHUNK_OVERLAP) {
        nextStart--;
        overlapSize += lines[nextStart].length + 1;
      }

      start = Math.max(start + 1, nextStart);
    }
  }

  return allChunks;
}
