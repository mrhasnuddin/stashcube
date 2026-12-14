import type { CommandContext } from "./install-commands";

export type InstallOption = {
  id: string;
  label: string;
  context: CommandContext;
  command: string;
  /** Text between backticks is shown as code. */
  caption: string;
};

const RUN_AND_CHOOSE = "Run in Terminal. Choose your agent when asked.";

/** The only place that holds Stashcube's own install commands. Home and /agents both read it. */
export function installOptions(siteUrl: string) {
  const base = siteUrl.replace(/\/$/, "");

  const skill: InstallOption[] = [
    { id: "npx", label: "npx", context: "terminal", command: `npx skills add ${base}`, caption: RUN_AND_CHOOSE },
    { id: "pnpm", label: "pnpm", context: "terminal", command: `pnpm dlx skills add ${base}`, caption: RUN_AND_CHOOSE },
    { id: "bunx", label: "bunx", context: "terminal", command: `bunx skills add ${base}`, caption: RUN_AND_CHOOSE },
    {
      id: "curl",
      label: "curl (Claude Code only)",
      context: "terminal",
      command: `mkdir -p ~/.claude/skills/stashcube && curl -fsSL ${base}/SKILL.md -o ~/.claude/skills/stashcube/SKILL.md`,
      caption: "Mac and Linux. Run in Terminal. Installs for Claude Code only.",
    },
    {
      id: "powershell",
      label: "PowerShell (Claude Code only)",
      context: "powershell",
      command: `New-Item -ItemType Directory -Force "$HOME\\.claude\\skills\\stashcube" | Out-Null; irm ${base}/SKILL.md -OutFile "$HOME\\.claude\\skills\\stashcube\\SKILL.md"`,
      caption: "Windows. Run in PowerShell. Installs for Claude Code only.",
    },
  ];

  const mcp: InstallOption[] = [
    {
      id: "claude-code",
      label: "Claude Code",
      context: "terminal",
      command: `claude mcp add --transport http stashcube ${base}/mcp`,
      caption: "Run in Terminal, not in the Claude Code chat.",
    },
    {
      id: "antigravity",
      label: "Antigravity",
      context: "terminal",
      command: `agy mcp add --type http stashcube ${base}/mcp`,
      caption: "Run in Terminal.",
    },
    {
      id: "codex",
      label: "Codex",
      context: "terminal",
      command: `codex mcp add stashcube --url ${base}/mcp`,
      caption: "Run in Terminal.",
    },
    {
      id: "url",
      label: "URL",
      context: "app-settings",
      command: `${base}/mcp`,
      caption: "Paste into your app's MCP settings.",
    },
  ];

  const prompt: InstallOption = {
    id: "prompt",
    label: "Prompt",
    context: "agent-chat",
    command: `Read ${base}/SKILL.md, then use Stashcube to recommend agent skills, find website references and pick UI libraries for my task.`,
    caption: "Paste into your AI agent's chat.",
  };

  return { skill, mcp, prompt };
}
