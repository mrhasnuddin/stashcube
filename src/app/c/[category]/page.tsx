import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { PageHeader } from "@/components/PageHeader";
import { getCategory, groupsWithCategories, itemsInCategory } from "@/lib/content";
import { pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return groupsWithCategories().flatMap((g) => g.categories.map((c) => ({ category: c.slug })));
}

export async function generateMetadata(props: PageProps<"/c/[category]">): Promise<Metadata> {
  const { category } = await props.params;
  const cat = getCategory(category);
  if (!cat) return {};
  const count = itemsInCategory(category).length;
  return pageMeta({
    title: cat.name,
    description: `${cat.description} Browse ${count} curated ${cat.name.toLowerCase()} resources on Stashcube.`,
    path: `/c/${category}`,
  });
}

export default async function CategoryPage(props: PageProps<"/c/[category]">) {
  const { category } = await props.params;
  const cat = getCategory(category);
  if (!cat) notFound();
  const items = itemsInCategory(category);
  if (items.length === 0) notFound();

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: cat.name, item: `${SITE_URL}/c/${cat.slug}` },
        ],
      },
      {
        "@type": "CollectionPage",
        name: cat.name,
        description: `${cat.description} Browse ${items.length} curated ${cat.name.toLowerCase()} resources on Stashcube.`,
        url: `${SITE_URL}/c/${cat.slug}`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.slice(0, 24).map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: item.title,
            url: `${SITE_URL}/item/${item.slug}`,
          })),
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageHeader trail={[{ label: cat.group }, { label: cat.name }]} />
      <div className="page-head">
        <span className="label">{cat.group}</span>
        <h1>{cat.name}</h1>
        <p>{cat.description}</p>
      </div>
      <Gallery items={items} subcategories={cat.subcategories} />
    </>
  );
}
