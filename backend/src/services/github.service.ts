
import axios from "axios";

const GITHUB_API = "https://api.github.com";

const SUPPORTED_EXTENSIONS = [
  ".ts", ".tsx", ".js", ".jsx",
  ".json", ".md", ".mdx", ".txt",
  ".html", ".css", ".scss",
  ".py", ".java", ".go", ".rs",
  ".php", ".sql", ".yml", ".yaml",
  ".toml", ".sh"
];

const IGNORED_DIRECTORIES = [
  "node_modules",
  "dist",
  "build",
  ".next",
  ".git",
  "coverage",
  "vendor",
  "out"
];

const IGNORED_FILES = [
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock"
];

function getRepositoryDetails(repoUrl: string) {
  const match = repoUrl.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/?#]+)\/?(?:[?#].*)?$/
  );

  if (!match) {
    throw new Error("Invalid GitHub repository URL");
  }

  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/, "")
  };
}

// STEP 1: Fetch repository metadata
export async function fetchRepository(repoUrl: string) {
  const { owner, repo } = getRepositoryDetails(repoUrl);

  const response = await axios.get(
    `${GITHUB_API}/repos/${owner}/${repo}`,
    {
      timeout: 30000,
      headers: {
        Accept: "application/vnd.github+json"
      }
    }
  );

  return {
    name: response.data.name,
    fullName: response.data.full_name,
    description: response.data.description,
    language: response.data.language,
    stars: response.data.stargazers_count,
    defaultBranch: response.data.default_branch,
    htmlUrl: response.data.html_url
  };
}

// STEP 2: Check whether a file should be processed
function shouldProcessFile(path: string, size: number) {
  const fileName = path.split("/").pop()?.toLowerCase() || "";

  const extension = "." + (fileName.split(".").pop() || "");

  const folders = path.split("/").slice(0, -1);

  if (folders.some(folder =>
    IGNORED_DIRECTORIES.includes(folder.toLowerCase())
  )) {
    return false;
  }

  if (IGNORED_FILES.includes(fileName)) {
    return false;
  }

  // Avoid environment files and potential secrets
  if (
    fileName.startsWith(".env") ||
    fileName.includes("secret") ||
    fileName.includes("credential") ||
    fileName.endsWith(".pem") ||
    fileName.endsWith(".key")
  ) {
    return false;
  }

  // Only process supported text/code files
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return false;
  }

  // Skip files larger than 200 KB
  if (size > 200 * 1024) {
    return false;
  }

  return true;
}

// STEP 3: Fetch repository file tree
export async function fetchRepositoryFiles(repoUrl: string) {
  const { owner, repo } = getRepositoryDetails(repoUrl);

  // Get repository metadata
  const repository = await fetchRepository(repoUrl);

  // Get complete file tree
  const treeResponse = await axios.get(
    `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${repository.defaultBranch}`,
    {
      params: {
        recursive: 1
      },
      timeout: 30000,
      headers: {
        Accept: "application/vnd.github+json"
      }
    }
  );

  const tree = treeResponse.data.tree;

  // Filter useful source files
  const filteredFiles = tree.filter((item: any) => {
    return (
      item.type === "blob" &&
      shouldProcessFile(item.path, item.size || 0)
    );
  });

  // Limit processing to 100 files for now
  const selectedFiles = filteredFiles.slice(0, 100);

  // Download actual source code
  const files = [];

  for (const file of selectedFiles) {
    try {
      const rawUrl =
        `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(repository.defaultBranch)}/${file.path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`;

      const response = await axios.get(rawUrl, {
        timeout: 30000,
        responseType: "text",
        transformResponse: [(data) => data]
      });

      files.push({
        path: file.path,
        size: file.size,
        sha: file.sha,
        content: response.data
      });
    } catch (error) {
      console.error(`Failed to fetch: ${file.path}`);
    }
  }

  return {
    repository: repository.fullName,
    totalFiles: tree.filter((item: any) => item.type === "blob").length,
    filteredFiles: filteredFiles.length,
    processedFiles: files.length,
    files
  };
}
