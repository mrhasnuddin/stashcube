import type { Metadata } from "next";
import { PackCard } from "@/components/PackCard";
import { PageHeader } from "@/components/PageHeader";
import { allPacks, packCount } from "@/lib/packs";
import { pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Starter packs",
  description:
    "Bundles of agent skills, companion tools and website references. Pick a runner, copy one line, or hand the prompt to your agent.",
  path: "/packs",
});

export default function PacksPage() {
  const packs = allPacks();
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
        description: `${packCount()} curated agent skill bundles on Stashcube.`,
        url: `${SITE_URL}/packs`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: packs.length,
          itemListElement: packs.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.title,
            description: p.summary,
            url: `${SITE_URL}/packs#${p.slug}`,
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
          {packCount()} curated agent skill bundles. Pick a runner, copy one line, or pass the full agent prompt.
        </p>
      </div>
      <nav className="filter-nav capsule-style" aria-label="Jump to pack">
        {packs.map((p) => (
          <a key={p.slug} href={`#${p.slug}`} className="filter-capsule">
            <span className="capsule-name">{p.title}</span>
            <span className="capsule-count">{p.skills.length}</span>
          </a>
        ))}
      </nav>
      <div className="pack-grid">
        {packs.map((pack) => (
          <PackCard key={pack.slug} pack={pack} headingLevel="h2" />
        ))}
      </div>
    </>
  );
}
