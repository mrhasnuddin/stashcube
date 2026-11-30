"use client";

import Link from "next/link";
import { useState } from "react";
import { rewriteRunner, type PackageRunner } from "@/lib/runner";
import { CopyButton } from "./CopyButton";

type TermTab = "skills" | "mcp" | "ai";
type SkillRunner = PackageRunner | "curl";
type McpClient = "claude" | "cursor" | "codex" | "url";

const SKILL_RUNNERS: { id: SkillRunner; label: string }[] = [
  { id: "npx", label: "npx" },
  { id: "pnpm", label: "pnpm" },
  { id: "bunx", label: "bunx" },
  { id: "curl", label: "curl" },
];

const MCP_CLIENTS: { id: McpClient; label: string }[] = [
  { id: "claude", label: "Claude" },
  { id: "cursor", label: "Cursor" },
  { id: "codex", label: "Codex" },
  { id: "url", label: "URL" },
];

export function HeroTerminal({
  siteUrl,
  defaultCliCommand,
}: {
  siteUrl: string;
  defaultCliCommand: string;
}) {
  const [tab, setTab] = useState<TermTab>("skills");
  const [runner, setRunner] = useState<SkillRunner>("npx");
  const [mcpClient, setMcpClient] = useState<McpClient>("claude");
  const base = siteUrl.replace(/\/$/, "");

  const skillCmd =
    runner === "curl"
      ? `mkdir -p ~/.claude/skills/stashcube && curl -fsSL ${base}/SKILL.md -o ~/.claude/skills/stashcube/SKILL.md`
      : rewriteRunner(defaultCliCommand, runner);

  const mcpCommands: Record<McpClient, string> = {
    claude: `claude mcp add --transport http stashcube ${base}/mcp`,
    cursor: `{"mcpServers":{"stashcube":{"url":"${base}/mcp"}}}`,
    codex: `codex mcp add stashcube --url ${base}/mcp`,
    url: `${base}/mcp`,
  };

  const aiPrompt = `Read ${base}/SKILL.md, find website references for my project, and pick the best starter pack.`;

  const activeCommand = tab === "skills" ? skillCmd : tab === "mcp" ? mcpCommands[mcpClient] : aiPrompt;
  const preview = activeCommand.replace(/\s+/g, " ").trim();

  return (
    <div className="hero-term-wrap">
      <div className="hero-term">
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />

        <div className="hero-term-bar">
          <div className="hero-term-tabs" role="tablist" aria-label="Quick setup mode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "skills"}
              onClick={() => setTab("skills")}
            >
              Skills
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "mcp"}
              onClick={() => setTab("mcp")}
            >
              MCP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "ai"}
              onClick={() => setTab("ai")}
            >
              Your AI
            </button>
          </div>

          <div className="hero-term-runners">
            {tab === "skills"
              ? SKILL_RUNNERS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="runner-pill"
                    aria-pressed={runner === r.id}
                    onClick={() => setRunner(r.id)}
                  >
                    {r.label}
                  </button>
                ))
              : tab === "mcp"
                ? MCP_CLIENTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="runner-pill"
                      aria-pressed={mcpClient === c.id}
                      onClick={() => setMcpClient(c.id)}
                    >
                      {c.label}
                    </button>
                  ))
                : <span className="hero-term-hint">Paste in any agent</span>}
          </div>
        </div>

        <div className="hero-term-row">
          <span className="hero-term-prompt" aria-hidden="true">
            {tab === "ai" ? ">" : "$"}
          </span>
          <code className="pack-cmd-code" title={activeCommand}>
            {preview}
          </code>
          <CopyButton text={activeCommand} label="Copy" />
        </div>
      </div>

      <p className="hero-term-foot label">
        Works with Claude Code, Cursor, Codex and Antigravity ·{" "}
        <Link href="/packs" className="hero-term-link">
          See all starter packs →
        </Link>
      </p>
    </div>
  );
}
