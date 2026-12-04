"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";

type McpClient = "claude" | "cursor" | "codex" | "url";
type SkillTab = "npx" | "pnpm" | "bunx" | "unix" | "windows" | "prompt";

export function McpSetup({ siteUrl }: { siteUrl: string }) {
  const [client, setClient] = useState<McpClient>("claude");
  const base = siteUrl.replace(/\/$/, "");

  const commands: Record<McpClient, string> = {
    claude: `claude mcp add --transport http stashcube ${base}/mcp`,
    cursor: `{"mcpServers":{"stashcube":{"url":"${base}/mcp"}}}`,
    codex: `codex mcp add stashcube --url ${base}/mcp`,
    url: `${base}/mcp`,
  };

  const activeText = commands[client];
  const previewText = activeText.replace(/\s+/g, " ").trim();

  return (
    <div className="pack-install">
      <div className="pack-tabs" role="tablist" aria-label="MCP client">
        <button type="button" role="tab" aria-selected={client === "claude"} onClick={() => setClient("claude")}>
          Claude Code
        </button>
        <button type="button" role="tab" aria-selected={client === "cursor"} onClick={() => setClient("cursor")}>
          Cursor
        </button>
        <button type="button" role="tab" aria-selected={client === "codex"} onClick={() => setClient("codex")}>
          Codex
        </button>
        <button type="button" role="tab" aria-selected={client === "url"} onClick={() => setClient("url")}>
          URL
        </button>
      </div>
      <div className="install pack-cmd">
        <code className="pack-cmd-code" title={activeText}>
          {previewText}
        </code>
        <CopyButton text={activeText} label="Copy" />
      </div>
    </div>
  );
}

export function AgentSetup({ siteUrl }: { siteUrl: string }) {
  const [tab, setTab] = useState<SkillTab>("npx");
  const base = siteUrl.replace(/\/$/, "");

  const commands: Record<SkillTab, string> = {
    npx: `npx skills add ${base}`,
    pnpm: `pnpm dlx skills add ${base}`,
    bunx: `bunx skills add ${base}`,
    unix: `mkdir -p ~/.claude/skills/stashcube && curl -fsSL ${base}/SKILL.md -o ~/.claude/skills/stashcube/SKILL.md`,
    windows: `New-Item -ItemType Directory -Force "$HOME\\.claude\\skills\\stashcube" | Out-Null; irm ${base}/SKILL.md -OutFile "$HOME\\.claude\\skills\\stashcube\\SKILL.md"`,
    prompt: `Read ${base}/SKILL.md and use Stashcube's API or MCP to recommend skills for my task, search web inspiration, and pick UI libraries.`,
  };

  const activeText = commands[tab];
  const previewText = activeText.replace(/\s+/g, " ").trim();

  return (
    <div className="pack-install">
      <div className="pack-tabs" role="tablist" aria-label="Agent install method">
        <button type="button" role="tab" aria-selected={tab === "npx"} onClick={() => setTab("npx")}>
          npx
        </button>
        <button type="button" role="tab" aria-selected={tab === "pnpm"} onClick={() => setTab("pnpm")}>
          pnpm
        </button>
        <button type="button" role="tab" aria-selected={tab === "bunx"} onClick={() => setTab("bunx")}>
          bunx
        </button>
        <button type="button" role="tab" aria-selected={tab === "unix"} onClick={() => setTab("unix")}>
          curl
        </button>
        <button type="button" role="tab" aria-selected={tab === "windows"} onClick={() => setTab("windows")}>
          Windows
        </button>
        <button type="button" role="tab" aria-selected={tab === "prompt"} onClick={() => setTab("prompt")}>
          Prompt
        </button>
      </div>
      <div className="install pack-cmd">
        <code className="pack-cmd-code" title={activeText}>
          {previewText}
        </code>
        <CopyButton text={activeText} label="Copy" />
      </div>
    </div>
  );
}
