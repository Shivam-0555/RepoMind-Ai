
import axios from "axios";

export async function fetchRepository(repoUrl: string) {
  const match = repoUrl.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/?#]+)\/?(?:[?#].*)?$/
  );

  if (!match) {
    throw new Error("Invalid GitHub repository URL");
  }

  const owner = match[1];
  const repo = match[2].replace(/\.git$/, "");

  const response = await axios.get(
    `https://api.github.com/repos/${owner}/${repo}`,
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
