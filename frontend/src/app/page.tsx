
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Code2,
  FileCode2,
  FolderGit2,
  GitBranch,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Sparkles,
  Star,
  X,
  Zap,
  Loader2,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Repository {
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  defaultBranch: string;
  htmlUrl: string;
  totalFiles: number;
  filteredFiles: number;
  processedFiles: number;
  chunks: number;
  status: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [repoUrl, setRepoUrl] = useState("");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const filteredRepos = useMemo(
    () =>
      repositories.filter((repo) =>
        repo.fullName.toLowerCase().includes(search.toLowerCase())
      ),
    [repositories, search]
  );

  const totalFiles = repositories.reduce(
    (sum, repo) => sum + repo.processedFiles,
    0
  );

  const totalChunks = repositories.reduce(
    (sum, repo) => sum + repo.chunks,
    0
  );

  async function connectRepository(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);

    try {
      // STEP 1: Fetch repository metadata
      const metadataResponse = await fetch(
        `${API_URL}/api/github/repository`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: repoUrl.trim(),
          }),
        }
      );

      const metadataResult = await metadataResponse.json();

      if (!metadataResponse.ok || !metadataResult.success) {
        throw new Error(
          metadataResult.message || "Failed to fetch repository."
        );
      }

      const metadata = metadataResult.data;

      // STEP 2: Fetch repository files and statistics
      const filesResponse = await fetch(
        `${API_URL}/api/github/repository/files`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: repoUrl.trim(),
          }),
        }
      );

      const filesResult = await filesResponse.json();

      if (!filesResponse.ok || !filesResult.success) {
        throw new Error(
          filesResult.message || "Failed to fetch repository files."
        );
      }

      const fileData = filesResult.data;

      // STEP 3: Create repository entry
      const newRepository: Repository = {
        name: metadata.name,
        fullName: metadata.fullName,
        description: metadata.description,
        language: metadata.language,
        stars: metadata.stars,
        defaultBranch: metadata.defaultBranch,
        htmlUrl: metadata.htmlUrl,
        totalFiles: fileData.totalFiles,
        filteredFiles: fileData.filteredFiles,
        processedFiles: fileData.processedFiles,
        chunks: 0,
        status: "Connected",
      };

      setRepositories((previous) => {
        const exists = previous.some(
          (repo) => repo.fullName === newRepository.fullName
        );

        if (exists) {
          return previous.map((repo) =>
            repo.fullName === newRepository.fullName
              ? newRepository
              : repo
          );
        }

        return [...previous, newRepository];
      });

      setSuccess(
        `${metadata.fullName} connected successfully!`
      );

      setRepoUrl("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Repositories", icon: FolderGit2 },
    { name: "AI Assistant", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.07] bg-[#0d0d10] transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/[0.07] px-6">
            <div className="flex items-center gap-3">
              <img
                src="/repomind-logo.png"
                alt="RepoMind AI"
                className="h-11 w-11 rounded-xl object-contain"
              />
              <div>
                <h1 className="text-lg font-bold tracking-tight">
                  RepoMind <span className="text-violet-400">AI</span>
                </h1>
                <p className="text-[10px] tracking-[0.2em] text-zinc-500">
                  CODE INTELLIGENCE
                </p>
              </div>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              className="text-zinc-400 lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-4 py-7">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
              Workspace
            </p>

            <div className="mb-7 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="text-xs font-semibold">Personal Space</p>
              <p className="mt-1 text-[10px] text-zinc-500">
                Free workspace
              </p>
            </div>

            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
              Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                      active
                        ? "bg-violet-500/10 text-violet-300"
                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => setActiveTab("Settings")}
              className="mt-8 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400 hover:bg-white/[0.04]"
            >
              <Settings size={18} />
              Settings
            </button>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
              <div className="mb-3 flex items-center gap-2 text-violet-300">
                <Sparkles size={16} />
                <span className="text-xs font-semibold">
                  RepoMind AI
                </span>
              </div>
              <p className="text-xs leading-5 text-zinc-400">
                Understand your codebase with intelligent AI-powered search.
              </p>
              <p className="mt-4 text-[10px] text-zinc-600">
                BUILT FOR DEVELOPERS
              </p>
            </div>
            <p className="mt-5 text-center text-[10px] text-zinc-600">
              RepoMind AI · v1.0.0
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex h-20 items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="text-zinc-400 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={21} />
              </button>
              <div>
                <p className="text-xs text-zinc-500">Workspace /</p>
                <p className="text-sm font-semibold">{activeTab}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] px-3 py-2 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] text-zinc-400">
                  Workspace ready
                </span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-violet-500/15 text-xs font-bold text-violet-300">
                SK
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-8 lg:px-10">

            {/* Overview */}
            {activeTab === "Overview" && (
              <>
                <section className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-[11px] text-violet-300">
                      <Sparkles size={13} />
                      Your intelligent coding workspace
                    </div>
                    <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                      Understand your code.
                      <br />
                      <span className="text-zinc-500">
                        Discover everything.
                      </span>
                    </h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-500">
                      Connect your repositories, explore your codebase and
                      get instant answers with AI.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveTab("Repositories")}
                    className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium hover:bg-violet-500"
                  >
                    <Plus size={17} />
                    Add Repository
                  </button>
                </section>

                {/* Dynamic Stats */}
                <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: "Repositories",
                      value: repositories.length,
                      icon: FolderGit2,
                      note: "Connected repositories",
                    },
                    {
                      label: "Files Processed",
                      value: totalFiles,
                      icon: FileCode2,
                      note: "Fetched source files",
                    },
                    {
                      label: "Code Chunks",
                      value: totalChunks,
                      icon: Code2,
                      note: "Available for retrieval",
                    },
                    {
                      label: "AI Engine",
                      value: "Ready",
                      icon: Zap,
                      note: "Local AI pipeline",
                    },
                  ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-white/[0.07] bg-[#111114] p-5 transition hover:border-violet-500/30"
                      >
                        <div className="mb-5 flex items-center justify-between">
                          <span className="text-xs text-zinc-500">
                            {stat.label}
                          </span>
                          <Icon size={17} className="text-violet-400" />
                        </div>
                        <p className="text-2xl font-semibold">
                          {stat.value}
                        </p>
                        <p className="mt-2 text-[11px] text-zinc-600">
                          {stat.note}
                        </p>
                      </div>
                    );
                  })}
                </section>

                {/* Repositories */}
                <section className="mb-9">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold">
                        Your repositories
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        Manage and explore your codebases
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("Repositories")}
                      className="flex items-center gap-1 text-xs text-violet-400"
                    >
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    {repositories.slice(0, 2).map((repo) => (
                      <RepositoryCard key={repo.fullName} repo={repo} />
                    ))}

                    {repositories.length === 0 && (
                      <div className="rounded-xl border border-dashed border-white/[0.12] p-8 text-center xl:col-span-2">
                        <GitBranch className="mx-auto mb-3 text-zinc-500" />
                        <p className="text-sm font-medium">
                          No repositories connected
                        </p>
                        <p className="mt-2 text-xs text-zinc-500">
                          Connect your first GitHub repository to get started.
                        </p>
                      </div>
                    )}
                  </div>
                </section>

                {/* AI Assistant */}
                <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.09] to-[#111114] p-6 sm:p-8">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="mb-3 flex items-center gap-2 text-violet-300">
                        <Bot size={19} />
                        <span className="text-xs font-semibold">
                          REPO AI ASSISTANT
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold">
                        Have a question about your code?
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-6 text-zinc-500">
                        Ask questions about authentication, APIs, functions
                        and architecture.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("AI Assistant")}
                      className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium hover:bg-violet-500"
                    >
                      <MessageSquare size={16} />
                      Open AI Chat
                    </button>
                  </div>
                </section>
              </>
            )}

            {/* Repositories */}
            {activeTab === "Repositories" && (
              <section>
                <div className="mb-8">
                  <h2 className="text-2xl font-semibold">
                    Repositories
                  </h2>
                  <p className="mt-2 text-sm text-zinc-500">
                    Connect and explore your GitHub codebases.
                  </p>
                </div>

                {/* Connect Form */}
                <div className="mb-8 rounded-xl border border-white/[0.08] bg-[#111114] p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                      <GitBranch size={22} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">
                        Connect GitHub Repository
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        Enter a public GitHub repository URL.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={connectRepository}
                    className="flex flex-col gap-3 sm:flex-row"
                  >
                    <input
                      type="url"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/username/repository"
                      disabled={loading}
                      className="min-w-0 flex-1 rounded-lg border border-white/[0.09] bg-[#09090b] px-4 py-3 text-sm outline-none transition focus:border-violet-500 placeholder:text-zinc-600 disabled:opacity-50"
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-medium transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <Plus size={17} />
                          Connect Repository
                        </>
                      )}
                    </button>
                  </form>

                  {error && (
                    <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
                      {error}
                    </p>
                  )}

                  {success && (
                    <p className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400">
                      {success}
                    </p>
                  )}

                  <p className="mt-4 text-[11px] text-zinc-600">
                    Currently supports public GitHub repositories.
                  </p>
                </div>

                {/* Repository List */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold">
                    Connected repositories ({repositories.length})
                  </h3>
                </div>

                <div className="mb-6 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#111114] px-4">
                  <Search size={17} className="text-zinc-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search repositories..."
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
                  />
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  {filteredRepos.map((repo) => (
                    <RepositoryCard key={repo.fullName} repo={repo} />
                  ))}

                  {filteredRepos.length === 0 && (
                    <p className="py-8 text-sm text-zinc-500 xl:col-span-2">
                      {repositories.length === 0
                        ? "No repositories connected yet."
                        : "No matching repositories found."}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* AI Assistant */}
            {activeTab === "AI Assistant" && (
              <section className="mx-auto max-w-3xl py-10">
                <div className="mb-10 text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                    <Bot size={28} />
                  </div>
                  <h2 className="text-2xl font-semibold">
                    Talk to your codebase.
                  </h2>
                  <p className="mt-2 text-sm text-zinc-500">
                    Your AI-powered code assistant.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-5">
                  <p className="text-sm text-zinc-300">
                    What would you like to understand about your repository?
                  </p>
                  <p className="mt-3 text-xs text-zinc-600">
                    Example: Where is user authentication implemented?
                  </p>
                  <p className="mt-5 rounded-lg border border-violet-500/20 bg-violet-500/[0.06] p-3 text-xs text-violet-300">
                    Chat interface will be connected to the RAG API in the next step.
                  </p>
                </div>
              </section>
            )}

            {/* Settings */}
            {activeTab === "Settings" && (
              <section>
                <h2 className="text-2xl font-semibold">Settings</h2>
                <p className="mt-2 text-sm text-zinc-500">
                  Workspace preferences will be available here.
                </p>
              </section>
            )}

            <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6">
              <p className="text-[11px] text-zinc-600">
                © 2026 RepoMind AI. Understand your code.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-zinc-600">
                <Activity size={13} />
                Built for developers
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function RepositoryCard({ repo }: { repo: Repository }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#111114] p-5 transition hover:border-violet-500/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
            <GitBranch size={21} />
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold">
              {repo.name}
            </h4>
            <p className="mt-1 truncate text-xs text-zinc-500">
              {repo.fullName}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] text-emerald-400">
          {repo.status}
        </span>
      </div>

      <p className="mt-4 line-clamp-2 text-xs text-zinc-500">
        {repo.description || "No repository description available."}
      </p>

      <div className="my-5 h-px bg-white/[0.06]" />

      <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Code2 size={14} />
          {repo.language || "Unknown"}
        </span>
        <span className="flex items-center gap-1.5">
          <FileCode2 size={14} />
          {repo.processedFiles} files
        </span>
        <span className="flex items-center gap-1.5">
          <Star size={14} />
          {repo.stars}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-600">
        <span>Branch: {repo.defaultBranch}</span>
        <a
          href={repo.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 hover:text-violet-300"
        >
          View on GitHub ↗
        </a>
      </div>
    </div>
  );
}
