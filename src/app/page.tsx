import Link from "next/link";
import { STUDIO_URL } from "@/components/DeanStudioLink";
import { HeroShader } from "@/components/HeroShader";
import { HeroTerminal } from "@/components/HeroTerminal";
import { HomeSkillsCatalog } from "@/components/HomeSkillsCatalog";
import { CategoryTile, ItemTile } from "@/components/ItemTile";
import { PackCard } from "@/components/PackCard";
import { PopularSkillsCarousel } from "@/components/PopularSkillsCarousel";
import { PixelCells } from "@/components/PixelCells";
import { PixelArrow } from "@/components/pixel";
import { getCategory, getItem, groupsWithCategories, itemsInCategory, latestItems, totalCount } from "@/lib/content";
import { featuredPacks, packCount } from "@/lib/packs";
import { SITE_NAME, SITE_URL, STUDIO_NAME, safeJsonLd } from "@/lib/site";

const HERO_LANES = [
  { href: "/c/ui", label: "Frontend UI" },
  { href: "/c/inspiration", label: "Web Inspo" },
  { href: "/c/skills", label: "Agent Skills" },
  { href: "/c/motion", label: "Motion" },
  { href: "/c/3d-tools", label: "3D Tools" },
  { href: "/c/colors-effects", label: "Shaders" },
];

const POPULAR_SKILL_SLUGS = [
  "hallmark",
  "stageshow",
  "genjutsu",
  "motion-design-skill",
  "unslop",
  "vgpu",
  "superpowers",
  "make-font",
  "diagram-design",
  "video-shotcraft",
  "reanimate",
  "ponytail",
];

export default function Home() {
  const groups = groupsWithCategories();
  const categoryCount = groups.reduce((n, g) => n + g.categories.length, 0);
  const latest = latestItems(8);
  const featured = featuredPacks();
  const inspoPreview = itemsInCategory("inspiration").slice(0, 4);

  const allSkills = itemsInCategory("skills");
  const skillsCategory = getCategory("skills");
  const subcategories = skillsCategory?.subcategories ?? [];
  const subNameBySlug = Object.fromEntries(subcategories.map((s) => [s.slug, s.name]));

  const curatedPopular = POPULAR_SKILL_SLUGS.map((slug) => getItem(slug)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );
  const popularSeen = new Set(curatedPopular.map((i) => i.slug));
  const popularSkills =
    curatedPopular.length >= 12
      ? curatedPopular.slice(0, 12)
      : [...curatedPopular, ...allSkills.filter((s) => !popularSeen.has(s.slug))].slice(0, 12);

  const itemTotal = totalCount();
  const totalPacks = packCount();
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
      a: `Point any MCP client at ${SITE_URL}/mcp — a stateless Streamable HTTP endpoint that needs no API key or account — to search inspirations, inspect .webp screenshots, and fetch starter packs.`,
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
              url: `${SITE_URL}/packs#${p.slug}`,
            })),
            ...popularSkills.map((s, idx) => ({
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
          {totalCount()} curated tools, skills &amp; web inspos across {categoryCount} categories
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
            <span className="t">Starter packs ({packCount()})</span>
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

      <PopularSkillsCarousel items={popularSkills} totalSkills={allSkills.length} subNameBySlug={subNameBySlug} />

      <section>
        <div className="section-head">
          <span className="label">Starter packs · Start in 10 seconds</span>
          <Link href="/packs">See all {packCount()} packs →</Link>
        </div>
        <div className="pack-grid pack-grid-3">
          {featured.map((pack) => (
            <PackCard key={pack.slug} pack={pack} headingLevel="h3" />
          ))}
        </div>
      </section>

      <HomeSkillsCatalog skills={allSkills} subcategories={subcategories} />

      <section>
        <div className="section-head">
          <span className="label">Web inspiration · Visual references for humans &amp; MCP</span>
          <Link href="/c/inspiration">See all {itemsInCategory("inspiration").length} sites →</Link>
        </div>
        <div className="grid">
          {inspoPreview.map((i, n) => (
            <ItemTile key={i.slug} item={i} priority={n < 4} />
          ))}
        </div>
      </section>

      <section>
        <span className="label">Browse by category</span>
        <div className="grid cat-grid">
          {groups.flatMap((g) =>
            g.categories.map((c) => <CategoryTile key={c.slug} slug={c.slug} name={c.name} group={g.name} description={c.description} count={c.count} />),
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
