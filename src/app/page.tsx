import Link from "next/link";
import { STUDIO_URL } from "@/components/DeanStudioLink";
import { HeroShader } from "@/components/HeroShader";
import { HeroTerminal } from "@/components/HeroTerminal";
import { HomeSkillsCatalog } from "@/components/HomeSkillsCatalog";
import { CategoryTile, ItemTile } from "@/components/ItemTile";
import { PackCard } from "@/components/PackCard";
import { PackCategoryTabs } from "@/components/PackCategoryTabs";
import { PixelCells } from "@/components/PixelCells";
import { PixelArrow } from "@/components/pixel";
import { getCategory, groupsWithCategories, itemsInCategory, latestItems, totalCount } from "@/lib/content";
import { featuredPacks, packCategories, packCount } from "@/lib/packs";
import { SITE_NAME, SITE_URL, STUDIO_NAME, safeJsonLd } from "@/lib/site";

const HERO_LANES = [
  { href: "/c/ui", label: "Frontend UI" },
  { href: "/c/inspiration", label: "Web Inspo" },
  { href: "/c/skills", label: "Agent Skills" },
  { href: "/c/motion", label: "Motion" },
  { href: "/c/3d-tools", label: "3D Tools" },
  { href: "/c/colors-effects", label: "Shaders" },
];

const HOME_PACKS_PER_CATEGORY = 9;

export default function Home() {
  const groups = groupsWithCategories();
  const categoryCount = groups.reduce((n, g) => n + g.categories.length, 0);
  const latest = latestItems(8);
  const featured = featuredPacks();
  const packCats = packCategories();
  const inspoItems = itemsInCategory("inspiration");
  const inspoPreview = inspoItems.slice(0, 4);

  const allSkills = itemsInCategory("skills");
  const skillsCategory = getCategory("skills");
  const subcategories = skillsCategory?.subcategories ?? [];

  const itemTotal = totalCount();
  const totalPacks = packCount();
  const toolsAndRefsTotal = itemTotal - allSkills.length;

  const faqItems = [
    {
      q: "What is Stashcube?",
      a: `Stashcube is a curated directory of ${itemTotal} frontend tools, AI agent skills, UI/3D/shader libraries, and website references across ${categoryCount} categories, maintained by ${STUDIO_NAME}.`,
    },
    {
      q: "How do Stashcube Starter Packs work?",
      a: `Stashcube includes ${totalPacks} focused starter packs of agent skills you can install in one command with npx, pnpm, or bunx, or copy as an Agent Prompt for Claude Code, Cursor, Codex, and Antigravity.`,
    },
    {
      q: "How do I connect Stashcube MCP to my coding agent?",
      a: `Point any MCP client at ${SITE_URL}/mcp (a stateless Streamable HTTP endpoint that needs no API key or account) to search inspirations, inspect .webp screenshots, and fetch starter packs.`,
    },
    {
      q: "Is Stashcube free to use for humans and AI agents?",
      a: "Yes. Browsing the directory, installing starter packs, and calling /mcp, /SKILL.md, /llms.txt, /llms-full.txt, and all public /api/* JSON routes are open access with no sign-up required.",
    },
    {
      q: "How are tools, skills, and website references organized?",
      a: `Resources are grouped across ${categoryCount} categories and sub-categories with visual tags, thumbnails, and direct install commands so both humans and coding agents can pick references quickly.`,
    },
  ];

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: STUDIO_NAME,
        url: STUDIO_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${SITE_NAME}: tools, AI skills & inspo for AI-native builders`,
        description: `Curated directory of ${itemTotal} frontend tools, AI agent skills, starter packs, and website references across ${categoryCount} categories.`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: [
            ...featured.map((p, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: p.title,
              url: `${SITE_URL}/packs/${p.slug}`,
            })),
            ...allSkills.slice(0, 12).map((s, idx) => ({
              "@type": "ListItem",
              position: featured.length + idx + 1,
              name: s.title,
              url: `${SITE_URL}/item/${s.slug}`,
            })),
          ],
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <section className="hero-center">
        <HeroShader />
        <span className="hero-pill label">
          <i className="hero-dot" aria-hidden="true" />
          {itemTotal} curated tools, skills &amp; web inspos across {categoryCount} categories
        </span>
        <h1>
          Tools, skills &amp; inspo for <span style={{ color: "var(--color-primary)" }}>AI-native builders.</span>
        </h1>
        <p className="hero-sub">
          Install curated agent skill packs in one command, inspect real website references via MCP, or browse the stash.
        </p>

        <HeroTerminal
          siteUrl={SITE_URL}
          defaultCliCommand={featured[0]?.cliCommand ?? "npx skills add nutlope/hallmark -g"}
        />

        <div className="hero-actions">
          <Link className="btn p" href="/c/ui">
            <span className="t">
              Browse library <PixelArrow />
            </span>
            <PixelCells kind="btn" />
          </Link>
          <Link className="btn s" href="/packs">
            <span className="t">Starter packs ({totalPacks})</span>
          </Link>
          <Link className="btn s" href="/agents">
            <span className="t">Connect MCP</span>
          </Link>
        </div>

        <nav className="hero-lanes" aria-label="Popular lanes">
          {HERO_LANES.map((lane) => (
            <Link key={lane.href} href={lane.href}>
              {lane.label}
            </Link>
          ))}
        </nav>
      </section>

      <section className="flow-grid" aria-label="Choose your workflow">
        <article className="flow-card">
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <div className="flow-card-head">
            <span className="label flow-kicker">Flow 01 · Use AI skills</span>
            <h2>Equip your coding agent</h2>
            <p>Grab a ready-made pack for your project type, or browse all {allSkills.length} skills one by one.</p>
          </div>
          <div className="flow-routes">
            <Link href="/packs" className="flow-route">
              <span className="flow-route-copy">
                <strong>Starter packs</strong>
                <span>Bundled skills grouped by job, ready in one command</span>
              </span>
              <span className="flow-route-meta">{totalPacks} packs →</span>
            </Link>
            <a href="#skills-catalogue" className="flow-route">
              <span className="flow-route-copy">
                <strong>Self-browse skills</strong>
                <span>Filter individual agent skills by domain and copy install lines</span>
              </span>
              <span className="flow-route-meta">{allSkills.length} skills →</span>
            </a>
          </div>
        </article>

        <article className="flow-card">
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <i className="c" aria-hidden="true" />
          <div className="flow-card-head">
            <span className="label flow-kicker">Flow 02 · Inspiration &amp; tools</span>
            <h2>Find references &amp; libraries</h2>
            <p>Study real site designs by palette and mood, or pick UI, 3D, shader and motion tools.</p>
          </div>
          <div className="flow-routes">
            <Link href="/c/inspiration" className="flow-route">
              <span className="flow-route-copy">
                <strong>Web inspiration</strong>
                <span>Real websites tagged by theme, layout, motion and hex palette</span>
              </span>
              <span className="flow-route-meta">{inspoItems.length} sites →</span>
            </Link>
            <a href="#browse-categories" className="flow-route">
              <span className="flow-route-copy">
                <strong>Tools &amp; UI libraries</strong>
                <span>Components, icons, fonts, 3D engines, shaders and motion libs</span>
              </span>
              <span className="flow-route-meta">{toolsAndRefsTotal} links →</span>
            </a>
          </div>
        </article>
      </section>

      <section>
        <div className="section-head">
          <span className="label">Skill packs · Start in 10 seconds</span>
          <Link href="/packs">See all {totalPacks} packs →</Link>
        </div>
        <PackCategoryTabs tabs={packCats.map((c) => ({ slug: c.slug, title: c.title, count: c.packs.length }))}>
          {packCats.map((c) => (
            <div key={c.slug}>
              <p className="pack-cat-summary">{c.summary}</p>
              <div className="bundle-grid">
                {c.packs.slice(0, HOME_PACKS_PER_CATEGORY).map((pack) => (
                  <PackCard key={pack.slug} pack={pack} headingLevel="h3" />
                ))}
              </div>
              {c.packs.length > HOME_PACKS_PER_CATEGORY ? (
                <Link className="pack-cat-more" href={`/packs#${c.slug}`}>
                  See all {c.packs.length} {c.title} packs →
                </Link>
              ) : null}
            </div>
          ))}
        </PackCategoryTabs>
      </section>

      <HomeSkillsCatalog skills={allSkills} subcategories={subcategories} />

      <section>
        <div className="section-head">
          <span className="label">Web inspiration · Visual references for humans &amp; MCP</span>
          <Link href="/c/inspiration">See all {inspoItems.length} sites →</Link>
        </div>
        <div className="grid">
          {inspoPreview.map((i, n) => (
            <ItemTile key={i.slug} item={i} priority={n < 4} />
          ))}
        </div>
      </section>

      <section id="browse-categories">
        <span className="label">Browse by category</span>
        <div className="grid cat-grid">
          {groups.flatMap((g) =>
            g.categories.map((c) => (
              <CategoryTile
                key={c.slug}
                slug={c.slug}
                name={c.name}
                group={g.name}
                description={c.description}
                count={c.count}
              />
            )),
          )}
        </div>
      </section>

      <section>
        <div className="section-head">
          <span className="label">Latest additions</span>
          <Link href="/new">See all →</Link>
        </div>
        <div className="grid">
          {latest.map((i) => (
            <ItemTile key={i.slug} item={i} />
          ))}
        </div>
      </section>

      <section className="home-faq" aria-labelledby="faq-heading">
        <div className="section-head">
          <span id="faq-heading" className="label">
            Frequently asked questions
          </span>
          <Link href="/about">About Stashcube →</Link>
        </div>
        <div className="faq-list">
          {faqItems.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>
                <span>{item.q}</span>
                <span className="log-plus" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
