import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { PageHeader } from "@/components/PageHeader";
import { getCategory, groupsWithCategories, itemsInCategory, type Category } from "@/lib/content";
import { plural } from "@/lib/plural";
import { pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

const describe = (cat: Category, count: number) => `${cat.description} ${plural(count, "link")} on Stashcube.`;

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
    description: describe(cat, count),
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
        description: describe(cat, items.length),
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
        <h1 className="page-title">{cat.name}</h1>
        <p>{cat.description}</p>
      </div>
      <Gallery items={items} subcategories={cat.subcategories} />
    </>
  );
}
