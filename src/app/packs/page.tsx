import type { Metadata } from "next";
import { CommandLine } from "@/components/CommandLine";
import { PackBrowser } from "@/components/PackBrowser";
import { PackCard } from "@/components/PackCard";
import { PackInstall } from "@/components/PackInstall";
import { PageHeader } from "@/components/PageHeader";
import { allPacks, packCategories, packCount } from "@/lib/packs";
import { plural } from "@/lib/plural";
import { pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Starter packs",
  description:
    "Agent skill packs for web design and build, motion graphics, and documents and slides. Open a pack for install commands or an agent prompt.",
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
        <h1 className="page-title">Starter packs</h1>
        <p>
          {packCount()} agent skill packs in {categories.length} categories. Install a whole category, one pack, or
          open any pack to inspect its skills.
        </p>
      </div>
      <PackBrowser
        groups={categories.map((c) => ({
          slug: c.slug,
          title: c.title,
          summary: c.summary,
          countLine: `${plural(c.packs.length, "pack")} · ${plural(c.skillCount, "skill")}`,
          install:
            c.commands.length > 1 ? (
              <CommandLine
                context="agent-chat"
                command={c.agentPrompt}
                caption="Give your agent this prompt, or open a pack to copy its commands."
              />
            ) : (
              <PackInstall commands={c.commands} skillCount={c.skillCount} agentPrompt={c.agentPrompt} />
            ),
          // featured packs first, then the order in packs.ts
          packs: [...c.packs]
            .sort((a, b) => Number(b.featured) - Number(a.featured))
            .map((pack) => ({ slug: pack.slug, card: <PackCard pack={pack} headingLevel="h3" /> })),
        }))}
      />
    </>
  );
}
