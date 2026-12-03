import rawPacks from "../../content/packs.json";
import { getItem, type ItemView } from "./content";

export const PACK_CATEGORIES = [
  {
    slug: "web-design-build",
    title: "Web Design & Build",
    summary: "Rank in Google, get cited by AI search, and make your site readable for agents.",
  },
  {
    slug: "motion-graphics",
    title: "Motion Graphics",
    summary: "Video and animation skills by use case: 19 packs from iart.ai.",
  },
  {
    slug: "documents-slides",
    title: "Documents & Slides",
    summary: "Word, Excel, PowerPoint and PDF files, slide decks and visual docs from your agent.",
  },
] as const;

export type CategorySlug = (typeof PACK_CATEGORIES)[number]["slug"];

/** A skill listed directly in a pack (no directory item); installed by the pack's own install lines. */
export type InlineSkill = { name: string; description: string; url: string };
type Credit = { name: string; url: string };

export type PackDef = {
  slug: string;
  category: CategorySlug;
  title: string;
  audience: string;
  summary: string;
  featured?: boolean;
  /** Item slugs, or inline skills for packs whose skills are not directory items. */
  skills: (string | InlineSkill)[];
  /** Install lines for inline-skill packs. */
  install?: string[];
  repo?: string;
  credit?: Credit;
  alternatives?: string[];
  tools: string[];
  inspirations: string[];
};

export type PackView = {
  slug: string;
  category: CategorySlug;
  title: string;
  audience: string;
  summary: string;
  featured: boolean;
  skills: ItemView[];
  inlineSkills: InlineSkill[];
  skillCount: number;
  repo: string | null;
  credit: Credit | null;
  alternatives: ItemView[];
  tools: ItemView[];
  inspirations: ItemView[];
  /** Non-null only when the whole pack installs with shell-safe CLI commands. */
  cliCommand: string | null;
  /** Full multi-line commands reference for all skills in the pack. */
  commandsBlock: string;
  /** Self-contained prompt any AI agent can execute regardless of installer mix. */
  agentPrompt: string;
};

export type CategoryView = {
  slug: CategorySlug;
  title: string;
  summary: string;
  packs: PackView[];
  skillCount: number;
  cliCommand: string | null;
  commandsBlock: string;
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
  inline: InlineSkill[],
  alternatives: ItemView[],
  tools: ItemView[],
  inspirations: ItemView[],
): string {
  const lines = [`Set up the Stashcube "${def.title}" skill pack for this project.`, ``];
  if (inline.length) {
    lines.push(
      `Install these agent skills (adapt commands to my agent environment):`,
      ...def.install!.map((l) => `- ${l}`),
      ``,
      `Skills included:`,
      ...inline.map((s) => `- ${s.name}: ${s.description}`),
    );
  } else {
    lines.push(
      `Install these core agent skills (adapt commands to my agent environment):`,
      ...skills.map((s) => `- ${s.title}: ${(s.install?.length ? s.install : [s.url]).join(" ; ")}`),
    );
  }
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

const categorySlugs = new Set<string>(PACK_CATEGORIES.map((c) => c.slug));

const packs: PackView[] = (rawPacks as PackDef[]).map((def) => {
  if (!categorySlugs.has(def.category)) {
    throw new Error(`Starter pack "${def.slug}" has unknown category "${def.category}".`);
  }
  const inlineSkills = def.skills.filter((s): s is InlineSkill => typeof s !== "string");
  const skillSlugs = def.skills.filter((s): s is string => typeof s === "string");
  if (inlineSkills.length && skillSlugs.length) {
    throw new Error(`Starter pack "${def.slug}" mixes item slugs and inline skills.`);
  }
  if (inlineSkills.length && !def.install?.length) {
    throw new Error(`Starter pack "${def.slug}" lists inline skills but has no install lines.`);
  }
  const skills = mustResolve(skillSlugs, def.slug);
  if (!skills.length && !inlineSkills.length) {
    throw new Error(`Starter pack "${def.slug}" has no skills.`);
  }
  const alternatives = mustResolve(def.alternatives ?? [], def.slug);
  const tools = mustResolve(def.tools, def.slug);
  const inspirations = mustResolve(def.inspirations, def.slug);

  let cliCommand: string | null;
  let commandsBlock: string;
  if (inlineSkills.length) {
    cliCommand = def.install!.join(" && ");
    commandsBlock = `# ${def.title}\n${def.install!.join("\n")}`;
  } else {
    const shellCommands = skills.map(shellCommandFor);
    cliCommand = shellCommands.every((c): c is string => c !== null) ? shellCommands.join(" && ") : null;
    commandsBlock = buildCommandsBlock(skills);
  }

  return {
    slug: def.slug,
    category: def.category,
    title: def.title,
    audience: def.audience,
    summary: def.summary,
    featured: Boolean(def.featured),
    skills,
    inlineSkills,
    skillCount: skills.length + inlineSkills.length,
    repo: def.repo ?? null,
    credit: def.credit ?? null,
    alternatives,
    tools,
    inspirations,
    cliCommand,
    commandsBlock,
    agentPrompt: buildAgentPrompt(def, skills, inlineSkills, alternatives, tools, inspirations),
  };
});

const categories: CategoryView[] = PACK_CATEGORIES.map((c) => {
  const members = packs.filter((p) => p.category === c.slug);
  const cli = members.map((p) => p.cliCommand);
  return {
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    packs: members,
    skillCount: members.reduce((n, p) => n + p.skillCount, 0),
    cliCommand: cli.every((x): x is string => x !== null) ? cli.join(" && ") : null,
    commandsBlock: members.map((p) => p.commandsBlock).join("\n\n"),
    agentPrompt: [
      `Set up every pack in the Stashcube "${c.title}" category for this project.`,
      ...members.map((p) => `\n## ${p.title}\n${p.agentPrompt.split("\n").slice(2).join("\n")}`),
    ].join("\n"),
  };
});

export const allPacks = (): PackView[] => packs;
export const featuredPacks = (): PackView[] => packs.filter((p) => p.featured);
export const packCount = (): number => packs.length;
export const getPack = (slug: string): PackView | undefined => packs.find((p) => p.slug === slug);
export const packCategories = (): CategoryView[] => categories;
export const getPackCategory = (slug: CategorySlug): CategoryView | undefined =>
  categories.find((c) => c.slug === slug);
