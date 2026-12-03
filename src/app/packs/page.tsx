import type { Metadata } from "next";
import Link from "next/link";
import { PackCard } from "@/components/PackCard";
import { PackInstall } from "@/components/PackInstall";
import { PageHeader } from "@/components/PageHeader";
import { allPacks, packCategories, packCount } from "@/lib/packs";
import { pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Starter packs",
  description:
    "Agent skill packs for web design and build, motion graphics, and documents and slides. Pick a runner, copy one line, or open any pack.",
  path: "/packs",
});

export default function PacksPage() {
  const packs = allPacks();
  const categories = packCategories();
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Starter packs", item: `${SITE_URL}/packs` },
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Starter packs",
        description: `${packCount()} curated agent skill packs in ${categories.length} categories on Stashcube.`,
        url: `${SITE_URL}/packs`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: packs.length,
          itemListElement: packs.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.title,
            description: p.summary,
            url: `${SITE_URL}/packs/${p.slug}`,
          })),
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageHeader trail={[{ label: "Starter packs" }]} />
      <div className="page-head">
        <span className="label">Starter packs</span>
        <h1>Starter packs</h1>
        <p>
          {packCount()} agent skill packs in {categories.length} categories. Install a whole category, one pack, or
          open any pack to inspect its skills.
        </p>
      </div>
      <nav className="filter-nav capsule-style" aria-label="Jump to a pack category">
        {categories.map((c) => (
          <Link key={c.slug} href={`#${c.slug}`} className="filter-capsule">
            <span className="capsule-name">{c.title}</span>
            <span className="capsule-count">{c.packs.length}</span>
          </Link>
        ))}
      </nav>
      {categories.map((c) => (
        <section key={c.slug} id={c.slug} className="pack-cat" aria-labelledby={`${c.slug}-heading`}>
          <div className="pack-cat-head">
            <div>
              <span className="label">
                {c.packs.length} packs · {c.skillCount} skills
              </span>
              <h2 id={`${c.slug}-heading`}>{c.title}</h2>
              <p>{c.summary}</p>
            </div>
            <PackInstall cliCommand={c.cliCommand} commandsBlock={c.commandsBlock} agentPrompt={c.agentPrompt} />
          </div>
          <div className="bundle-grid">
            {c.packs.map((pack) => (
              <PackCard key={pack.slug} pack={pack} headingLevel="h3" />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
