import rawPacks from "../../content/packs.json";
import { getItem, type ItemView } from "./content";

export type PackDef = {
  slug: string;
  title: string;
  audience: string;
  summary: string;
  featured?: boolean;
  skills: string[];
  alternatives?: string[];
  tools: string[];
  inspirations: string[];
};

export type PackView = {
  slug: string;
  title: string;
  audience: string;
  summary: string;
  featured: boolean;
  skills: ItemView[];
  alternatives: ItemView[];
  tools: ItemView[];
  inspirations: ItemView[];
  /** Non-null only when every skill in the pack has a single shell-safe CLI install command. */
  cliCommand: string | null;
  /** Full multi-line commands reference for all skills in the pack. */
  commandsBlock: string;
  /** Self-contained prompt any AI agent can execute regardless of installer mix. */
  agentPrompt: string;
};

function mustResolve(slugs: string[], packSlug: string): ItemView[] {
  return slugs.map((slug) => {
    const item = getItem(slug);
    if (!item) {
      throw new Error(`Starter pack "${packSlug}" references missing item slug "${slug}".`);
    }
    return item;
  });
}

function shellCommandFor(item: ItemView): string | null {
  const lines = item.install;
  if (!lines?.length) return null;

  const skillsAdd = lines.find((l) => /^npx\s+skills(@\S+)?\s+add\b/.test(l.trim()));
  if (skillsAdd) return skillsAdd.trim();

  if (lines.length === 1) {
    const single = lines[0].trim();
    if (
      /^(npm\s+(i|install)|npx)\s+/.test(single) &&
      !/^(\/|claude\s+plugin|git\s+clone|curl|irm)\b/.test(single)
    ) {
      return single;
    }
  }
  return null;
}

function buildCommandsBlock(skills: ItemView[]): string {
  return skills
    .filter((s) => s.install?.length)
    .map((s) => `# ${s.title}\n${s.install!.join("\n")}`)
    .join("\n\n");
}

function buildAgentPrompt(
  def: PackDef,
  skills: ItemView[],
  alternatives: ItemView[],
  tools: ItemView[],
  inspirations: ItemView[],
): string {
  const lines = [
    `Set up the Stashcube "${def.title}" starter pack for this project.`,
    ``,
    `Install these core agent skills (adapt commands to my agent environment):`,
    ...skills.map((s) => `- ${s.title}: ${(s.install?.length ? s.install : [s.url]).join(" ; ")}`),
  ];
  if (alternatives.length) {
    lines.push(
      ``,
      `Related alternatives (use if they fit better for a specific task):`,
      ...alternatives.map(
        (a) => `- ${a.title}: ${(a.install?.length ? a.install : [a.url]).join(" ; ")} (${a.description})`,
      ),
    );
  }
  if (tools.length) {
    lines.push(``, `Companion tools and libraries:`, ...tools.map((t) => `- ${t.title} (${t.url})`));
  }
  if (inspirations.length) {
    lines.push(
      ``,
      `Website references:`,
      ...inspirations.map((i) => `- ${i.title} (${i.url}): ${i.description}`),
    );
  }
  return lines.join("\n");
}

const packs: PackView[] = (rawPacks as PackDef[]).map((def) => {
  const skills = mustResolve(def.skills, def.slug);
  const alternatives = mustResolve(def.alternatives ?? [], def.slug);
  const tools = mustResolve(def.tools, def.slug);
  const inspirations = mustResolve(def.inspirations, def.slug);
  const shellCommands = skills.map(shellCommandFor);
  const cliCommand = shellCommands.every((c): c is string => c !== null) ? shellCommands.join(" && ") : null;

  return {
    slug: def.slug,
    title: def.title,
    audience: def.audience,
    summary: def.summary,
    featured: Boolean(def.featured),
    skills,
    alternatives,
    tools,
    inspirations,
    cliCommand,
    commandsBlock: buildCommandsBlock(skills),
    agentPrompt: buildAgentPrompt(def, skills, alternatives, tools, inspirations),
  };
});

export const allPacks = (): PackView[] => packs;
export const featuredPacks = (): PackView[] => packs.filter((p) => p.featured);
export const packCount = (): number => packs.length;
