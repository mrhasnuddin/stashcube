import Link from "next/link";
import { STUDIO_URL } from "@/components/DeanStudioLink";
import { AgentInstall } from "@/components/AgentInstall";
import { HeroShader } from "@/components/HeroShader";
import { CategoryTile, ItemTile } from "@/components/ItemTile";
import { PackCard } from "@/components/PackCard";
import { PixelCells } from "@/components/PixelCells";
import { PixelArrow } from "@/components/pixel";
import { SearchBox } from "@/components/SearchBox";
import { groupsWithCategories, latestItems, totalCount } from "@/lib/content";
import { featuredPacks, packCount } from "@/lib/packs";
import { SITE_NAME, SITE_URL, STUDIO_NAME, safeJsonLd } from "@/lib/site";

export default function Home() {
  const groups = groupsWithCategories();
  const categoryCount = groups.reduce((n, g) => n + g.categories.length, 0);
  const latest = latestItems(4);
  const featured = featuredPacks();
  const itemTotal = totalCount();
  const packTotal = packCount();

  const doors = [
    {
      href: "/packs",
      kicker: "Get a bundle",
      title: "Starter packs",
      text: "Agent skills grouped by job, so you can set up a whole task at once.",
      more: `See ${packTotal} packs →`,
    },
    {
      href: "#browse-categories",
      kicker: "Browse yourself",
      title: "The library",
      text: "UI components, fonts, 3D tools, website inspiration and single skills, sorted by category.",
      more: `Browse ${categoryCount} categories →`,
    },
  ];

  // Shown on the page and sent to search engines as FAQ data, so both always say the same.
  const faqItems = [
    {
      q: "What is Stashcube?",
      a: `Stashcube is a curated directory of ${itemTotal} frontend tools, AI agent skills, UI and 3D libraries, and website references in ${categoryCount} categories, maintained by ${STUDIO_NAME}.`,
    },
    {
      q: "How do starter packs work?",
      a: `A starter pack is a set of agent skills for one job. Open a pack to copy its install commands, run them one at a time, or give your agent the ready-made prompt. There are ${packTotal} packs.`,
    },
    {
      q: "How do I connect Stashcube to my coding agent?",
      a: `Add ${SITE_URL}/mcp as a remote MCP server. MCP is the standard way AI apps plug into outside tools. It works with Claude Code, Antigravity, Codex, Cursor and other MCP clients, with no account or API key.`,
    },
    {
      q: "Is Stashcube free?",
      a: "Yes. You can browse, install starter packs and use the agent endpoints without signing up.",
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
          numberOfItems: featured.length,
          itemListElement: featured.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.title,
            url: `${SITE_URL}/packs/${p.slug}`,
          })),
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
          {itemTotal} links in {categoryCount} categories
        </span>
        <h1 className="page-title">
          Tools, skills &amp; inspo for <span className="hero-accent">AI-native builders.</span>
        </h1>
        <p className="hero-sub">
          Find UI libraries, agent skills and website inspiration yourself, or connect your AI agent and let it look for you.
        </p>
        <div className="hero-search">
          <SearchBox placeholder="Search tools, skills and sites" />
        </div>

        <AgentInstall mode="compact" siteUrl={SITE_URL} />

        <div className="hero-actions">
          <Link className="btn p" href="/packs">
            <span className="t">
              Get a starter pack <PixelArrow />
            </span>
            <PixelCells kind="btn" />
          </Link>
          <a className="btn s" href="#browse-categories">
            <span className="t">Browse categories</span>
          </a>
        </div>
      </section>

      <section aria-labelledby="start-heading">
        <h2 id="start-heading">Two ways to start</h2>
        <div className="doors">
          {doors.map((d) => (
            <article key={d.href} className="card door-card">
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <i className="c" aria-hidden="true" />
              <span className="label door-kicker">{d.kicker}</span>
              <h3 className="card-title">
                <Link href={d.href} className="card-link">
                  {d.title}
                </Link>
              </h3>
              <p className="card-desc">{d.text}</p>
              <span className="card-go" aria-hidden="true">
                {d.more}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="packs-heading">
        <div className="section-head">
          <h2 id="packs-heading">Top starter packs</h2>
          <Link href="/packs">All {packTotal} packs →</Link>
        </div>
        <div className="bundle-grid">
          {featured.map((pack) => (
            <PackCard key={pack.slug} pack={pack} headingLevel="h3" />
          ))}
        </div>
      </section>

      <section id="browse-categories" aria-labelledby="categories-heading">
        <h2 id="categories-heading">Browse {categoryCount} categories</h2>
        <p className="section-sub">{itemTotal} links in total. Some are listed in more than one category.</p>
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
                variant="compact"
              />
            )),
          )}
        </div>
      </section>

      <section aria-labelledby="latest-heading">
        <div className="section-head">
          <h2 id="latest-heading">Latest additions</h2>
          <Link href="/new" aria-label="See all latest additions">
            See all →
          </Link>
        </div>
        <div className="grid latest-grid">
          {latest.map((i) => (
            <ItemTile key={i.slug} item={i} />
          ))}
        </div>

        <div className="section-head home-faq">
          <h2 id="faq-heading">Common questions</h2>
          <Link href="/about">About Stashcube →</Link>
        </div>
        <div className="faq-list" role="group" aria-labelledby="faq-heading">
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
