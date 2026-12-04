import type { Metadata } from "next";
import { AgentSetup, McpSetup } from "@/components/AgentSetup";
import { CopyButton } from "@/components/CopyButton";
import { PageHeader } from "@/components/PageHeader";
import { absUrl } from "@/lib/agent-api";
import { totalCount } from "@/lib/content";
import { packCount } from "@/lib/packs";
import { pageMeta, safeJsonLd, SITE_URL, STUDIO_NAME } from "@/lib/site";
import { STUDIO_URL } from "@/components/DeanStudioLink";

export const metadata: Metadata = pageMeta({
  title: "MCP and agents",
  description:
    "Connect coding agents to Stashcube via the Streamable HTTP MCP server, SKILL.md, llms.txt and public JSON routes.",
  path: "/agents",
});

const MCP_TOOLS = [
  {
    name: "stashcube_recommend_setup",
    summary: "Matches a project goal to a starter pack (core skills and alternatives), site references and libraries.",
  },
  {
    name: "stashcube_search_inspo",
    summary: "Filters website references by query, industry, theme, aesthetic, layout, motion or similarTo slug.",
  },
  {
    name: "stashcube_get_image",
    summary: "Returns .webp homepage screenshots directly as image blocks so agents can inspect sites themselves.",
  },
  {
    name: "stashcube_get_pack",
    summary: "Returns CLI commands, agent prompt, core skills, alternatives and companion tools for any pack.",
  },
  {
    name: "stashcube_list_facets",
    summary: "Lists exact categories, industries, visual filters and pack slugs.",
  },
  {
    name: "stashcube_search_stash",
    summary: "Searches UI libraries, 3D tools, shaders, icons, fonts, motion frameworks and skills.",
  },
];

const ENDPOINTS = [
  {
    method: "POST",
    path: "/mcp",
    summary: "Stateless Streamable HTTP MCP endpoint. Open access, returns .webp screenshot blocks.",
  },
  {
    method: "GET",
    path: "/SKILL.md",
    summary: "Drop-in workflow telling agents how to look up site references and pick a pack.",
  },
  {
    method: "GET",
    path: "/llms.txt",
    summary: "Markdown index of Stashcube MCP tools, JSON routes, packs and categories.",
  },
  {
    method: "GET",
    path: "/llms-full.txt",
    summary: "Full Markdown catalog with all resources, install commands, tags and starter packs.",
  },
  {
    method: "GET",
    path: "/.well-known/mcp/server-card.json",
    summary: "Well-known MCP server card describing Streamable HTTP transport and tools.",
  },
  {
    method: "GET",
    path: "/.well-known/skills/index.json",
    summary: "Well-known skills discovery manifest powering npx skills add https://stashcube.dev.",
  },
  {
    method: "GET",
    path: "/.well-known/agent-skills/index.json",
    summary: "Well-known agent skills discovery index with SHA-256 digest.",
  },
  {
    method: "GET",
    path: "/.well-known/api-catalog",
    summary: "RFC 9727 API catalog linkset for automated agent discovery.",
  },
  {
    method: "GET",
    path: "/api/facets",
    summary: "Exact filter names: industries, top tags, visual filters, categories and pack slugs.",
  },
  {
    method: "GET",
    path: "/api/packs",
    summary: "All starter packs with skills, alternatives, companion tools, site references and CLI commands.",
  },
  {
    method: "GET",
    path: "/api/inspo",
    summary: "Search website references (?q, ?industry, ?theme, ?aesthetic, ?similarTo) with thumbnail URLs.",
  },
  {
    method: "GET",
    path: "/api/search",
    summary: "Search the full catalog (?q, ?category, ?subcategory, ?tag, ?hasInstall).",
  },
];

const EXAMPLE_PROMPTS = [
  {
    title: "Recommend skills and web inspo",
    prompt:
      "Use Stashcube MCP to suggest a setup for a dark AI devtool landing page, check the top 3 site screenshots, and tell me which skills to install.",
  },
  {
    title: "Find similar references",
    prompt:
      "Search Stashcube inspiration similar to active-theory for a 3D WebGPU portfolio, check the screenshots, and list matching 3D libraries.",
  },
  {
    title: "Find UI libraries and tools",
    prompt:
      "Use Stashcube to recommend UI component libraries, icons and motion tools for a SaaS dashboard.",
  },
];

export default function AgentsPage() {
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "MCP and agents", item: `${SITE_URL}/agents` },
        ],
      },
      {
        "@type": "WebAPI",
        name: "Stashcube MCP & Public Agent API",
        description:
          "Stateless Streamable HTTP MCP server, SKILL.md, llms.txt, and open JSON routes for inspecting curated frontend tools, agent skills, and website references.",
        documentation: `${SITE_URL}/agents`,
        url: `${SITE_URL}/mcp`,
        provider: {
          "@type": "Organization",
          name: STUDIO_NAME,
          url: STUDIO_URL,
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageHeader trail={[{ label: "MCP and agents" }]} />
      <div className="page-head">
        <span className="label">MCP and agents</span>
        <h1>Connect your agent</h1>
        <p>
          No account or API key needed. Point your agent at our MCP endpoint, drop in <code>SKILL.md</code>, or read the JSON routes directly. Everything stays in sync with all{" "}
          {totalCount()} links and {packCount()} packs.
        </p>
      </div>

      <section>
        <span className="label">1 · Remote MCP</span>
        <div className="agent-panel">
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <div className="agent-mcp-head">
            <span className="badge">LIVE</span>
            <code>{absUrl("/mcp")}</code>
          </div>
          <p className="agent-panel-copy">
            Connect once so your agent can inspect website screenshots, choose between core and alternative skills, and pull exact install commands.
          </p>
          <McpSetup siteUrl={SITE_URL} />
          <div className="mcp-tools-grid">
            {MCP_TOOLS.map((t) => (
              <div key={t.name} className="mcp-tool-item">
                <code>{t.name}</code>
                <span>{t.summary}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <span className="label">2 · SKILL.md</span>
        <div className="agent-panel">
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <p className="agent-panel-copy">
            Save <code>SKILL.md</code> to your agent&apos;s skills folder so it checks site references and matching packs before writing UI code.
          </p>
          <AgentSetup siteUrl={SITE_URL} />
          <div className="agent-panel-links">
            <a href="/SKILL.md" target="_blank" rel="noopener noreferrer">
              View raw /SKILL.md →
            </a>
            <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
              View /llms.txt →
            </a>
            <a href="/llms-full.txt" target="_blank" rel="noopener noreferrer">
              View /llms-full.txt →
            </a>
          </div>
        </div>
      </section>

      <section>
        <span className="label">3 · Endpoints</span>
        <ul className="endpoint-list">
          {ENDPOINTS.map((ep) => {
            const fullUrl = absUrl(ep.path);
            return (
              <li key={ep.path} className="endpoint-row">
                <span className="badge out">{ep.method}</span>
                <a className="endpoint-path" href={ep.path} target="_blank" rel="noopener noreferrer">
                  {ep.path}
                </a>
                <span className="endpoint-desc">{ep.summary}</span>
                <CopyButton text={fullUrl} label="Copy URL" />
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <span className="label">4 · Example prompts</span>
        <div className="prompt-grid">
          {EXAMPLE_PROMPTS.map((ex) => (
            <article key={ex.title} className="prompt-card">
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <h2>{ex.title}</h2>
              <p>{ex.prompt}</p>
              <div className="prompt-card-foot">
                <CopyButton text={ex.prompt} label="Copy prompt" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
