import { createHash } from "node:crypto";
import {
  allItems,
  getItem,
  groupsWithCategories,
  itemsInCategory,
  totalCount,
  type ItemView,
} from "./content";
import { allPacks, featuredPacks, packCount, type PackView } from "./packs";
import { SITE_NAME, SITE_URL, STUDIO_NAME } from "./site";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};

export function jsonResponse(data: unknown, status = 200) {
  return Response.json(data, { status, headers: CORS_HEADERS });
}

export function textResponse(
  body: string,
  contentType = "text/markdown; charset=utf-8",
  status = 200,
) {
  return new Response(body, {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": contentType },
  });
}

export function absUrl(path: string): string {
  const base = SITE_URL.replace(/\/$/, "");
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

export function serializeItem(item: ItemView) {
  return {
    slug: item.slug,
    title: item.title,
    url: item.url,
    stashcubeUrl: absUrl(`/item/${item.slug}`),
    thumbnailUrl: item.thumbnail ? absUrl(item.thumbnail) : null,
    category: item.category,
    categoryName: item.categoryName,
    subcategory: item.subcategory ?? null,
    tags: item.tags,
    description: item.description,
    ...(item.pricing ? { pricing: item.pricing } : {}),
    ...(item.install?.length ? { install: item.install } : {}),
    ...(item.visual ? { visual: item.visual } : {}),
  };
}

export function serializePack(pack: PackView) {
  return {
    slug: pack.slug,
    category: pack.category,
    title: pack.title,
    audience: pack.audience,
    summary: pack.summary,
    featured: pack.featured,
    skillCount: pack.skillCount,
    ...(pack.repo ? { repo: pack.repo } : {}),
    ...(pack.credit ? { credit: pack.credit } : {}),
    stashcubeUrl: absUrl(`/packs/${pack.slug}`),
    apiUrl: absUrl(`/api/packs/${pack.slug}`),
    cliCommand: pack.cliCommand,
    commandsBlock: pack.commandsBlock,
    agentPrompt: pack.agentPrompt,
    skills: pack.skills.map(serializeItem),
    inlineSkills: pack.inlineSkills,
    alternatives: pack.alternatives.map(serializeItem),
    tools: pack.tools.map(serializeItem),
    inspirations: pack.inspirations.map(serializeItem),
  };
}

export function getPackBySlug(slug: string) {
  const pack = allPacks().find((p) => p.slug === slug);
  return pack ? serializePack(pack) : null;
}

export function getFacets() {
  const groups = groupsWithCategories();
  const categories = groups.flatMap((g) =>
    g.categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      group: g.name,
      count: c.count,
      subcategories: c.subcategories,
    })),
  );

  const inspoItems = itemsInCategory("inspiration");
  const inspoCat = categories.find((c) => c.slug === "inspiration");
  const inspoIndustries = (inspoCat?.subcategories ?? []).map((sub) => ({
    slug: sub.slug,
    name: sub.name,
    count: inspoItems.filter((i) => i.subcategory === sub.slug || i.subs.includes(sub.slug)).length,
  }));

  const tagCounts = new Map<string, number>();
  const themes = new Set<string>();
  const aesthetics = new Set<string>();
  const layouts = new Set<string>();
  const motion = new Set<string>();

  for (const item of inspoItems) {
    for (const tag of item.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    if (item.visual?.theme) themes.add(item.visual.theme);
    for (const a of item.visual?.aesthetic ?? []) aesthetics.add(a);
    for (const l of item.visual?.layout ?? []) layouts.add(l);
    for (const m of item.visual?.motion ?? []) motion.add(m);
  }

  const inspoTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 30)
    .map(([tag, count]) => ({ tag, count }));

  return {
    siteUrl: SITE_URL,
    totalItems: totalCount(),
    totalPacks: packCount(),
    categories,
    inspoIndustries,
    inspoTags,
    visualFacets: {
      themes: [...themes].sort(),
      aesthetics: [...aesthetics].sort(),
      layouts: [...layouts].sort(),
      motion: [...motion].sort(),
    },
    packs: allPacks().map((p) => ({
      slug: p.slug,
      category: p.category,
      title: p.title,
      audience: p.audience,
      skillCount: p.skillCount,
      hasCli: p.cliCommand !== null,
    })),
  };
}

function tokenize(q?: string): string[] {
  return (q ?? "")
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function packSummaryItem(p: PackView) {
  return {
    slug: p.slug,
    category: p.category,
    title: p.title,
    audience: p.audience,
    summary: p.summary,
    cliCommand: p.cliCommand,
    stashcubeUrl: absUrl(`/packs/${p.slug}`),
    apiUrl: absUrl(`/api/packs/${p.slug}`),
  };
}

export function matchPacks(matchedItems: ItemView[], queryTokens: string[], industry?: string) {
  const matchedSlugs = new Set(matchedItems.map((i) => i.slug));
  const tokens = [...queryTokens, ...(industry ? tokenize(industry.replace(/-/g, " ")) : [])];

  const scored = allPacks()
    .map((pack) => {
      let score = 0;
      const packItems = [...pack.inspirations, ...pack.tools, ...pack.skills];
      for (const item of packItems) {
        if (matchedSlugs.has(item.slug)) score += 5;
      }

      const haystack = [
        pack.slug,
        pack.title,
        pack.summary,
        pack.audience,
        ...packItems.flatMap((i) => [i.title, ...i.tags]),
        ...pack.inlineSkills.flatMap((s) => [s.name, s.description]),
      ]
        .join(" ")
        .toLowerCase();

      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 2;
      }
      return { pack, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const chosen = scored.length > 0 ? scored.slice(0, 2).map((x) => x.pack) : featuredPacks().slice(0, 2);
  return chosen.map(packSummaryItem);
}

export type InspoQuery = {
  q?: string;
  industry?: string;
  tag?: string;
  theme?: string;
  aesthetic?: string;
  layout?: string;
  motion?: string;
  includeGalleries?: boolean;
  similarTo?: string;
  limit?: number;
};

export function searchInspo(params: InspoQuery) {
  const inspoPool = itemsInCategory("inspiration");
  const poolMap = new Map(inspoPool.map((i) => [i.slug, i]));
  if (params.includeGalleries) {
    for (const g of itemsInCategory("galleries")) {
      if (!poolMap.has(g.slug)) poolMap.set(g.slug, g);
    }
  }
  const pool = [...poolMap.values()];
  const limit = Math.min(30, Math.max(1, Number(params.limit) || 10));

  if (params.similarTo) {
    const anchor = getItem(params.similarTo);
    if (!anchor) {
      return {
        error: `Unknown similarTo slug "${params.similarTo}".`,
        count: 0,
        totalMatched: 0,
        items: [],
        recommendedPacks: [],
      };
    }

    const anchorAesthetics = new Set(anchor.visual?.aesthetic ?? []);
    const anchorLayouts = new Set(anchor.visual?.layout ?? []);
    const anchorMotion = new Set(anchor.visual?.motion ?? []);
    const anchorTags = new Set(anchor.tags);

    const ranked = pool
      .filter((i) => i.slug !== anchor.slug)
      .map((item) => {
        let score = 0;
        if (anchor.subcategory && item.subcategory === anchor.subcategory) score += 3;
        for (const t of item.tags) {
          if (anchorTags.has(t)) score += 2;
        }
        if (anchor.visual?.theme && item.visual?.theme === anchor.visual.theme) score += 1;
        for (const a of item.visual?.aesthetic ?? []) {
          if (anchorAesthetics.has(a)) score += 2;
        }
        for (const l of item.visual?.layout ?? []) {
          if (anchorLayouts.has(l)) score += 2;
        }
        for (const m of item.visual?.motion ?? []) {
          if (anchorMotion.has(m)) score += 2;
        }
        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.item.order - b.item.order)
      .map((x) => x.item);

    const sliced = ranked.slice(0, limit);
    return {
      count: sliced.length,
      totalMatched: ranked.length,
      items: sliced.map(serializeItem),
      recommendedPacks: matchPacks([anchor, ...sliced], anchor.tags, anchor.subcategory),
    };
  }

  let filtered = pool;
  if (params.industry) {
    const ind = params.industry.toLowerCase();
    filtered = filtered.filter(
      (i) =>
        i.subcategory?.toLowerCase() === ind ||
        i.subcategory?.toLowerCase().includes(ind) ||
        i.subs.some((s) => s.toLowerCase() === ind || s.toLowerCase().includes(ind)),
    );
  }
  if (params.tag) {
    const tagLower = params.tag.toLowerCase();
    filtered = filtered.filter((i) => i.tags.some((t) => t.toLowerCase() === tagLower));
  }
  if (params.theme) {
    const themeLower = params.theme.toLowerCase();
    filtered = filtered.filter((i) => i.visual?.theme?.toLowerCase() === themeLower);
  }
  if (params.aesthetic) {
    const aesLower = params.aesthetic.toLowerCase();
    filtered = filtered.filter((i) => i.visual?.aesthetic?.some((a) => a.toLowerCase() === aesLower));
  }
  if (params.layout) {
    const layLower = params.layout.toLowerCase();
    filtered = filtered.filter((i) => i.visual?.layout?.some((l) => l.toLowerCase() === layLower));
  }
  if (params.motion) {
    const motLower = params.motion.toLowerCase();
    filtered = filtered.filter((i) => i.visual?.motion?.some((m) => m.toLowerCase() === motLower));
  }

  const tokens = tokenize(params.q);
  let ranked = filtered;
  if (tokens.length > 0) {
    ranked = filtered
      .map((item) => {
        const title = item.title.toLowerCase();
        const desc = item.description.toLowerCase();
        const sub = (item.subcategory ?? "").toLowerCase();
        const tags = item.tags.map((t) => t.toLowerCase());
        const notes = (item.visual?.designNotes ?? "").toLowerCase();
        const visualTerms = [
          item.visual?.theme ?? "",
          ...(item.visual?.aesthetic ?? []),
          ...(item.visual?.layout ?? []),
          ...(item.visual?.motion ?? []),
        ].map((v) => v.toLowerCase());

        let score = 0;
        let matchedCount = 0;
        for (const tok of tokens) {
          let tokHit = false;
          if (title.includes(tok)) {
            score += 5;
            tokHit = true;
          }
          if (tags.some((t) => t.includes(tok))) {
            score += 3;
            tokHit = true;
          }
          if (sub.includes(tok)) {
            score += 3;
            tokHit = true;
          }
          if (desc.includes(tok)) {
            score += 2;
            tokHit = true;
          }
          if (notes.includes(tok)) {
            score += 2;
            tokHit = true;
          }
          if (visualTerms.some((v) => v.includes(tok))) {
            score += 2;
            tokHit = true;
          }
          if (tokHit) matchedCount += 1;
        }
        if (matchedCount === tokens.length && tokens.length > 1) score += 4;
        return { item, score, matchedCount };
      })
      .filter((x) => x.matchedCount > 0)
      .sort((a, b) => b.score - a.score || a.item.order - b.item.order)
      .map((x) => x.item);
  }

  const sliced = ranked.slice(0, limit);
  return {
    count: sliced.length,
    totalMatched: ranked.length,
    items: sliced.map(serializeItem),
    recommendedPacks: matchPacks(sliced, tokens, params.industry),
  };
}

export type CatalogQuery = {
  q?: string;
  category?: string;
  subcategory?: string;
  tag?: string;
  hasInstall?: boolean;
  limit?: number;
};

export function searchCatalog(params: CatalogQuery) {
  let pool = params.category ? itemsInCategory(params.category) : allItems();

  if (params.subcategory) {
    const subLower = params.subcategory.toLowerCase();
    pool = pool.filter(
      (i) => i.subcategory?.toLowerCase() === subLower || i.subs.some((s) => s.toLowerCase() === subLower),
    );
  }
  if (params.tag) {
    const tagLower = params.tag.toLowerCase();
    pool = pool.filter((i) => i.tags.some((t) => t.toLowerCase() === tagLower));
  }
  if (params.hasInstall) {
    pool = pool.filter((i) => Boolean(i.install?.length));
  }

  const tokens = tokenize(params.q);
  let ranked = pool;
  if (tokens.length > 0) {
    ranked = pool
      .map((item) => {
        const title = item.title.toLowerCase();
        const desc = item.description.toLowerCase();
        const notes = (item.notes ?? "").toLowerCase();
        const cat = `${item.category} ${item.categoryName} ${item.subcategory ?? ""}`.toLowerCase();
        const tags = item.tags.map((t) => t.toLowerCase());

        let score = 0;
        let matchedCount = 0;
        for (const tok of tokens) {
          let tokHit = false;
          if (title.includes(tok)) {
            score += 5;
            tokHit = true;
          }
          if (tags.some((t) => t.includes(tok))) {
            score += 3;
            tokHit = true;
          }
          if (cat.includes(tok)) {
            score += 2;
            tokHit = true;
          }
          if (desc.includes(tok)) {
            score += 2;
            tokHit = true;
          }
          if (notes.includes(tok)) {
            score += 1;
            tokHit = true;
          }
          if (tokHit) matchedCount += 1;
        }
        if (matchedCount === tokens.length && tokens.length > 1) score += 4;
        return { item, score, matchedCount };
      })
      .filter((x) => x.matchedCount > 0)
      .sort((a, b) => b.score - a.score || a.item.order - b.item.order)
      .map((x) => x.item);
  }

  const limit = Math.min(50, Math.max(1, Number(params.limit) || 20));
  const sliced = ranked.slice(0, limit);
  return {
    count: sliced.length,
    totalMatched: ranked.length,
    items: sliced.map(serializeItem),
  };
}

export function recommendSetup(params: { goal: string; industry?: string; theme?: string }) {
  const tokens = tokenize(params.goal);
  const inspo = searchInspo({
    q: params.goal,
    industry: params.industry,
    theme: params.theme,
    limit: 4,
  });

  const inspoPool = itemsInCategory("inspiration");
  const matchedViews = inspo.items
    .map((x) => inspoPool.find((item) => item.slug === x.slug))
    .filter((x): x is ItemView => Boolean(x));

  const matchedSummaries = matchPacks(matchedViews, tokens, params.industry);
  const recommendedPacks = matchedSummaries
    .map((summary) => getPackBySlug(summary.slug))
    .filter((p): p is NonNullable<ReturnType<typeof getPackBySlug>> => Boolean(p));

  const companionLibraries = searchCatalog({ q: params.goal, limit: 6 }).items.filter(
    (i) => i.category !== "inspiration" && i.category !== "skills",
  );

  return {
    goal: params.goal,
    recommendedPacks,
    inspirations: inspo.items,
    companionLibraries: companionLibraries.slice(0, 4),
  };
}

export function renderLlmsTxt(): string {
  const packs = allPacks();
  const categories = groupsWithCategories().flatMap((g) => g.categories);

  return [
    `# Stashcube`,
    ``,
    `> Public library of ${totalCount()} tools, UI libraries, 3D resources, AI skills and website references across ${categories.length} categories and ${packs.length} starter packs. No account or API key needed.`,
    ``,
    `## Remote MCP server`,
    ``,
    `- Endpoint: \`${absUrl("/mcp")}\` (Stateless Streamable HTTP, open access)`,
    `- Server card: \`${absUrl("/.well-known/mcp/server-card.json")}\``,
    `- Tools: \`stashcube_list_facets\`, \`stashcube_recommend_setup\`, \`stashcube_search_inspo\`, \`stashcube_get_image\`, \`stashcube_get_pack\`, \`stashcube_search_stash\``,
    ``,
    `## Agent skill & full index`,
    ``,
    `- [Stashcube SKILL.md](${absUrl("/SKILL.md")}): Workflow that tells coding agents how to look up site references, check screenshots, and pick a starter pack.`,
    `- [Agent skills discovery index](${absUrl("/.well-known/agent-skills/index.json")}): Well-known index with SHA-256 digest.`,
    `- [Full catalog Markdown (llms-full.txt)](${absUrl("/llms-full.txt")}): Complete catalog of all ${totalCount()} resources and ${packs.length} starter packs in one file.`,
    ``,
    `## API endpoints`,
    ``,
    `- \`GET ${absUrl("/.well-known/api-catalog")}\`: RFC 9727 API catalog (\`application/linkset+json\`).`,
    `- \`GET ${absUrl("/api/facets")}\`: Categories, website industries, top tags, visual filters and pack slugs.`,
    `- \`GET ${absUrl("/api/packs")}\`: All ${packs.length} starter packs with skills, related alternatives, tools, site references and CLI commands.`,
    `- \`GET ${absUrl("/api/packs/{slug}")}\`: Single starter pack by slug.`,
    `- \`GET ${absUrl("/api/inspo?q=&industry=&tag=&theme=&aesthetic=&layout=&motion=&includeGalleries=true&similarTo=&limit=10")}\`: Search website references with thumbnail URLs and matching starter packs.`,
    `- \`GET ${absUrl("/api/search?q=&category=&subcategory=&tag=&hasInstall=true&limit=20")}\`: Search all ${totalCount()} links across UI, 3D, icons, fonts, motion, shaders and skills.`,
    ``,
    `## Starter packs`,
    ``,
    ...packs.map(
      (p) => `- [${p.title}](${absUrl(`/api/packs/${p.slug}`)}): ${p.summary} (${p.skillCount} skills, ${p.alternatives.length} alternatives)`,
    ),
    ``,
    `## Categories`,
    ``,
    ...categories.map(
      (c) => `- [${c.name}](${absUrl(`/c/${c.slug}`)}): ${c.description} (${c.count} links)`,
    ),
    ``,
  ].join("\n");
}

export function renderLlmsFullTxt(): string {
  const packs = allPacks();
  const categories = groupsWithCategories().flatMap((g) => g.categories);

  const lines: string[] = [
    `# ${SITE_NAME} — Full Catalog Reference`,
    ``,
    `> Curated by ${STUDIO_NAME}: ${totalCount()} tools, AI agent skills, UI/3D/shader libraries, and website references across ${categories.length} categories and ${packs.length} starter packs. Canonical site: ${absUrl("/")}`,
    ``,
    `## Discovery & Agent Interfaces`,
    ``,
    `- Remote MCP (Streamable HTTP): \`${absUrl("/mcp")}\``,
    `- MCP Server Card: \`${absUrl("/.well-known/mcp/server-card.json")}\``,
    `- Agent Skill: \`${absUrl("/SKILL.md")}\``,
    `- Agent Skills Index: \`${absUrl("/.well-known/agent-skills/index.json")}\``,
    `- RFC 9727 API Catalog: \`${absUrl("/.well-known/api-catalog")}\``,
    `- JSON Facets: \`${absUrl("/api/facets")}\``,
    `- JSON Packs: \`${absUrl("/api/packs")}\``,
    `- JSON Search: \`${absUrl("/api/search")}\``,
    `- JSON Inspiration Search: \`${absUrl("/api/inspo")}\``,
    ``,
    `## Starter Packs (${packs.length})`,
    ``,
  ];

  for (const p of packs) {
    lines.push(
      `### ${p.title} (\`${p.slug}\`)`,
      `- Audience: ${p.audience}`,
      `- Summary: ${p.summary}`,
      `- Page: ${absUrl(`/packs/${p.slug}`)}`,
      ...(p.cliCommand ? [`- CLI: \`${p.cliCommand}\``] : []),
      `- Core skills: ${[
        ...p.skills.map((s) => `[${s.title}](${absUrl(`/item/${s.slug}`)})`),
        ...p.inlineSkills.map((s) => `[${s.name}](${s.url})`),
      ].join(", ")}`,
      ...(p.alternatives.length
        ? [`- Alternatives: ${p.alternatives.map((a) => `[${a.title}](${absUrl(`/item/${a.slug}`)})`).join(", ")}`]
        : []),
      ``,
    );
  }

  lines.push(`## Categories & Resources (${totalCount()})`, ``);

  for (const cat of categories) {
    const catItems = itemsInCategory(cat.slug);
    lines.push(`### ${cat.name} (\`${cat.slug}\` · ${catItems.length} links)`, `${cat.description}`, ``);
    for (const item of catItems) {
      const metaParts = [
        item.url,
        `stashcube: ${absUrl(`/item/${item.slug}`)}`,
        ...(item.tags.length ? [`tags: ${item.tags.join(", ")}`] : []),
        ...(item.install?.[0] ? [`install: \`${item.install[0]}\``] : []),
      ];
      lines.push(`- **${item.title}** — ${item.description} (${metaParts.join(" | ")})`);
    }
    lines.push(``);
  }

  return lines.join("\n");
}

export function renderMcpServerCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.json",
    name: "stashcube",
    title: `${SITE_NAME} MCP`,
    version: "1.0.0",
    description:
      "Stateless Streamable HTTP MCP server for Stashcube: search curated frontend tools, AI agent skills, starter packs, and .webp website inspiration screenshots.",
    websiteUrl: absUrl("/agents"),
    documentationUrl: absUrl("/agents"),
    transport: {
      type: "streamable-http",
      endpoint: absUrl("/mcp"),
    },
    authentication: {
      type: "none",
    },
    capabilities: {
      tools: true,
      resources: false,
      prompts: false,
    },
    tools: [
      "stashcube_list_facets",
      "stashcube_recommend_setup",
      "stashcube_search_inspo",
      "stashcube_get_image",
      "stashcube_get_pack",
      "stashcube_search_stash",
    ],
  };
}

export function renderAgentSkillsIndex() {
  const skillBody = renderSkillMd();
  const sha256 = createHash("sha256").update(skillBody, "utf8").digest("hex");
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: "stashcube",
        type: "skill-md",
        description:
          "Use Stashcube to recommend AI agent skills for a task, search website design inspiration with screenshots, and find UI, 3D, shader and motion libraries.",
        url: "/SKILL.md",
        digest: `sha256:${sha256}`,
      },
    ],
  };
}

export function renderWellKnownSkillsIndex() {
  return {
    skills: [
      {
        name: "stashcube",
        description:
          "Use Stashcube to recommend AI agent skills for a task, search website design inspiration with screenshots, and find UI, 3D, shader and motion libraries.",
        files: ["SKILL.md"],
      },
    ],
  };
}

export function renderApiCatalog() {
  return {
    linkset: [
      {
        anchor: absUrl("/"),
        "service-desc": [
          { href: absUrl("/SKILL.md"), type: "text/markdown" },
          { href: absUrl("/llms.txt"), type: "text/plain" },
          { href: absUrl("/llms-full.txt"), type: "text/plain" },
        ],
        "service-doc": [{ href: absUrl("/agents"), type: "text/html" }],
        "service-meta": [{ href: absUrl("/.well-known/mcp/server-card.json"), type: "application/json" }],
        describedby: [
          { href: absUrl("/api/facets"), type: "application/json" },
          { href: absUrl("/api/packs"), type: "application/json" },
          { href: absUrl("/api/search"), type: "application/json" },
          { href: absUrl("/api/inspo"), type: "application/json" },
        ],
      },
    ],
  };
}

export function renderSkillMd(): string {
  const packs = allPacks();
  const base = SITE_URL.replace(/\/$/, "");

  return [
    `---`,
    `name: stashcube`,
    `description: Use Stashcube to recommend AI agent skills for a task, search website inspiration with screenshots, and find UI, 3D, shader and motion libraries before designing or coding.`,
    `---`,
    ``,
    `# Stashcube: skills, web inspiration and UI tools for agents`,
    ``,
    `Stashcube (\`${base}\`) holds ${totalCount()} UI libraries, 3D tools, shaders, AI skills and website references, plus ${packs.length} skill packs. Connect through the Remote MCP (\`${base}/mcp\`) or the public JSON routes to recommend skills for a user's task, pull web inspiration screenshots, and look up UI components or libraries.`,
    ``,
    `## MCP tools (\`${base}/mcp\`)`,
    ``,
    `- \`stashcube_list_facets\`: Get exact industry, visual, category and pack slugs.`,
    `- \`stashcube_recommend_setup\`: Match a project goal to a starter pack (core skills and alternatives), site references and companion libraries.`,
    `- \`stashcube_search_inspo\`: Filter website references by query, industry, theme, aesthetic, layout, motion or \`similarTo\`.`,
    `- \`stashcube_get_image\`: Load \`.webp\` homepage screenshots directly as image blocks.`,
    `- \`stashcube_get_pack\`: Get install commands, alternatives and companion tools for one pack.`,
    `- \`stashcube_search_stash\`: Search all ${totalCount()} links in the library.`,
    ``,
    `## Workflow`,
    ``,
    `1. **Write a one-line brief.** State the product type, audience, page or screen, and general feel.`,
    `2. **Check available filters.** Call \`stashcube_list_facets\` (or \`GET ${base}/api/facets\`) once so you use exact \`inspoIndustries\`, \`inspoTags\`, \`visualFacets\`, \`categories\` and \`packs\` slugs.`,
    `3. **Search website references.** Call \`stashcube_search_inspo\` (or \`GET ${base}/api/inspo?q=<keywords>&industry=<slug>&theme=dark&aesthetic=minimal&limit=6\`). Add \`&includeGalleries=true\` or \`similarTo=<slug>\` if you need more hits.`,
    `4. **Look at the screenshots.** Call \`stashcube_get_image\` on the top 3 to 5 slugs (or inspect their \`thumbnailUrl\` \`.webp\` images). Do not pick references from text alone.`,
    `5. **Write a short design direction.** Before editing code, note:`,
    `   - Layout, grid and section order`,
    `   - Type scale and font choices`,
    `   - Color roles (background, surface, text, accent)`,
    `   - Spacing, borders, radius and motion`,
    `   - What to borrow from each reference, linking both \`stashcubeUrl\` and \`url\``,
    `6. **Pick the matching pack and tools.** Call \`stashcube_recommend_setup\` or \`stashcube_get_pack\` (or \`GET ${base}/api/packs/<slug>\`). Check both core \`skills\` and \`alternatives\`, then install only what fits the project so you avoid redundant rules.`,
    ``,
    `## Starter packs`,
    ``,
    `| Pack | Title | Audience | Core skills | Alternatives |`,
    `| --- | --- | --- | --- | --- |`,
    ...packs.map(
      (p) =>
        `| \`${p.slug}\` | ${p.title} | ${p.audience} | ${[...p.skills.map((s) => s.slug), ...p.inlineSkills.map((s) => s.name)].map((n) => `\`${n}\``).join(", ")} | ${p.alternatives.length ? p.alternatives.map((a) => `\`${a.slug}\``).join(", ") : "-"} |`,
    ),
    ``,
    `Fetch any pack via \`GET ${base}/api/packs/<slug>\` to read \`cliCommand\`, \`commandsBlock\`, \`agentPrompt\`, \`alternatives\`, \`tools\` and \`inspirations\`.`,
    ``,
  ].join("\n");
}
