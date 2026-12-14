import { plural } from "./plural";

/** Where a command is typed or pasted. */
export type CommandContext = "terminal" | "powershell" | "claude-code" | "app-settings" | "agent-chat";

export const CONTEXT_LABEL: Record<CommandContext, string> = {
  terminal: "Terminal",
  powershell: "PowerShell",
  "claude-code": "Claude Code",
  "app-settings": "App settings",
  "agent-chat": "Agent chat",
};

/** The install fields of a directory item (see `Item` in content.ts). */
export type InstallSource = {
  install?: string[];
  installMode?: "either";
  installLabels?: string[];
  installNote?: string;
};

export type InstallGroup = { title: string; context: CommandContext; helper: string | null; commands: string[] };

export type InstallPlan = {
  /** "steps": run every group in order. "either": the groups are choices, pick one. */
  mode: "steps" | "either";
  groups: InstallGroup[];
  note: string | null;
};

type Kind = "terminal" | "claude-code" | "unix" | "windows";

function kindOf(line: string): Kind {
  if (line.startsWith("/")) return "claude-code";
  if (/^curl\b.*\|\s*(ba|z)?sh\b/.test(line)) return "unix";
  if (/^irm\b.*\|\s*iex\b/.test(line)) return "windows";
  return "terminal";
}

const CONTEXT_OF: Record<Kind, CommandContext> = {
  terminal: "terminal",
  "claude-code": "claude-code",
  unix: "terminal",
  windows: "powershell",
};

const STEP_TITLE: Record<Kind, string> = {
  terminal: "Run in Terminal",
  "claude-code": "Type in Claude Code",
  unix: "Mac and Linux",
  windows: "Windows (PowerShell)",
};

const CHOICE_TITLE: Record<Kind, string> = { ...STEP_TITLE, terminal: "Terminal", "claude-code": "Claude Code" };

const helperFor = (context: CommandContext, count: number) =>
  count < 2
    ? null
    : context === "claude-code"
      ? "Type each line in the Claude Code chat, one at a time."
      : "Run one line at a time, in order.";

/**
 * Sorts an item's install lines into groups by where they are typed. Neighbouring lines of the same kind (or with the
 * same label) share a group. The item page, the cards and llms-full.txt all read this, so they always agree.
 */
export function installPlan(item: InstallSource): InstallPlan {
  const mode = item.installMode ?? "steps";
  const titles = mode === "either" ? CHOICE_TITLE : STEP_TITLE;
  const groups: InstallGroup[] = [];

  for (const [i, raw] of (item.install ?? []).entries()) {
    const line = raw.trim();
    const kind = kindOf(line);
    const context = CONTEXT_OF[kind];
    const title = item.installLabels?.[i] ?? titles[kind];
    const last = groups.at(-1);
    if (last && last.title === title && last.context === context) last.commands.push(line);
    else groups.push({ title, context, helper: null, commands: [line] });
  }
  for (const g of groups) g.helper = helperFor(g.context, g.commands.length);

  return { mode, groups, note: item.installNote ?? null };
}

export type CardInstall =
  | { kind: "copy"; label: "Copy command" | "Copy for Claude Code"; command: string }
  | { kind: "steps"; label: "Install steps →" }
  | { kind: "details"; label: "Details →" };

/** The one action in a card footer. It only copies when one line is the whole install. */
export function cardInstall(item: InstallSource): CardInstall {
  const lines = item.install ?? [];
  if (!lines.length) return { kind: "details", label: "Details →" };
  if (lines.length > 1) return { kind: "steps", label: "Install steps →" };
  const command = lines[0].trim();
  return {
    kind: "copy",
    label: kindOf(command) === "claude-code" ? "Copy for Claude Code" : "Copy command",
    command,
  };
}

/** Install lines as Markdown for llms-full.txt and agent prompts. One plain command gives one line. */
export function installMarkdown(item: InstallSource): string[] {
  const { mode, groups, note } = installPlan(item);
  if (!groups.length) return [];
  const only = groups[0];
  if (groups.length === 1 && only.commands.length === 1) {
    return [`Install: \`${only.commands[0]}\``, ...(note ? [`Note: ${note}`] : [])];
  }

  const out: string[] = [];
  if (mode === "either") out.push("Install (pick one):");
  for (const g of groups) {
    const indent = mode === "either" ? "  " : "";
    const bullet = mode === "either" ? "- " : "";
    if (g.commands.length === 1) {
      out.push(`${indent}${bullet}${g.title}: \`${g.commands[0]}\``);
    } else {
      out.push(`${indent}${bullet}${g.title} (one line at a time, in order):`);
      out.push(...g.commands.map((c) => `${indent}  - \`${c}\``));
    }
  }
  if (note) out.push(`Note: ${note}`);
  return out;
}

/** Caption under a pack's commands. */
export function packInstallCaption(commandCount: number, skillCount: number): string {
  if (!commandCount) return "Copy the agent prompt to install.";
  if (commandCount > 1) {
    return `${plural(commandCount, "command")} install all ${plural(skillCount, "skill")}. Run them one at a time.`;
  }
  return skillCount === 1 ? "One command installs the skill." : `One command installs all ${skillCount} skills.`;
}
