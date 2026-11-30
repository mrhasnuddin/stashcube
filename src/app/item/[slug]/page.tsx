import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { InstallBlock } from "@/components/InstallBlock";
import { ItemTile } from "@/components/ItemTile";
import { LazyThumb } from "@/components/LazyThumb";
import { PageHeader } from "@/components/PageHeader";
import { PixelCells } from "@/components/PixelCells";
import { PixelArrow, PixelPlaceholder } from "@/components/pixel";
import { allItems, getCategory, getItem, neighbours, related } from "@/lib/content";
import { OG_LANDSCAPE, pageMeta, safeJsonLd, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return allItems().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata(props: PageProps<"/item/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const item = getItem(slug);
  if (!item) return {};
  return pageMeta({
    title: item.title,
    description: item.description || `${item.title} in ${item.categoryName}`,
    path: `/item/${slug}`,
    images: item.thumbnail ? [{ url: item.thumbnail, width: 800, height: 500, alt: item.title }, OG_LANDSCAPE] : undefined,
  });
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export default async function ItemPage(props: PageProps<"/item/[slug]">) {
  const { slug } = await props.params;
  const item = getItem(slug);
  if (!item) notFound();
  const cat = getCategory(item.category)!;
  const sub = cat.subcategories.find((s) => s.slug === item.subcategory);
  const { prev, next } = neighbours(item);
  const more = related(item, 4);

  const isSoftware = ["ui", "icons", "fonts", "backend", "3d-tools", "colors-effects", "motion", "skills", "mcp-agents", "tools"].includes(
    item.category,
  );
  const itemUrl = `${SITE_URL}/item/${item.slug}`;
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: cat.name, item: `${SITE_URL}/c/${cat.slug}` },
          { "@type": "ListItem", position: 3, name: item.title, item: itemUrl },
        ],
      },
      {
        "@type": isSoftware ? "SoftwareApplication" : "WebSite",
        name: item.title,
        description: item.description || `${item.title} in ${cat.name}`,
        url: itemUrl,
        sameAs: item.url,
        ...(item.thumbnail ? { image: `${SITE_URL}${item.thumbnail}` } : {}),
        ...(item.tags.length ? { keywords: item.tags.join(", ") } : {}),
        datePublished: item.addedAt,
        ...(isSoftware ? { applicationCategory: cat.name } : {}),
      },
    ],
  });

  return (
    <article className="item">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageHeader trail={[{ label: cat.group }, { label: cat.name, href: `/c/${cat.slug}` }, { label: item.title }]} />
      <div className="item-grid">
        <div>
          <p className="label item-cat-trail">
            <Link href={`/c/${cat.slug}`}>{cat.name}</Link>
            {sub ? (
              <>
                <span className="sep">/</span>
                <Link href={`/c/${cat.slug}?sub=${sub.slug}`}>{sub.name}</Link>
              </>
            ) : null}
          </p>
          {item.comingSoon ? (
            <p className="badges">
              <span className="badge soon">COMING SOON</span>
            </p>
          ) : null}
          <h1>{item.title}</h1>
          {item.description ? <p className="lede">{item.description}</p> : null}
          <p className="label host">
            {host(item.url)} · Added {date(item.addedAt)}
          </p>
          <div className="row" style={{ marginTop: "var(--primitive-spacing-6)" }}>
            <a className="btn p" href={item.url} target="_blank" rel="noopener noreferrer">
              <span className="t">
                Visit site <PixelArrow />
              </span>
              <PixelCells kind="btn" />
            </a>
            <CopyButton text={item.url} />
          </div>
          {item.install?.length ? (
            <div style={{ marginTop: "var(--primitive-spacing-6)" }}>
              <span className="label">Install</span>
              <InstallBlock lines={item.install} />
            </div>
          ) : null}
          {(() => {
            const extraCats = [...new Set((item.also ?? []).map((a) => a.category))].filter((c) => c !== item.category);
            if (!extraCats.length) return null;
            return (
              <p className="label host" style={{ marginTop: "var(--primitive-spacing-4)" }}>
                Also in{" "}
                {extraCats.map((c, n) => (
                  <span key={c}>
                    {n > 0 ? ", " : ""}
                    <Link href={`/c/${c}`}>{getCategory(c)?.name ?? c}</Link>
                  </span>
                ))}
              </p>
            );
          })()}
          {item.visual ? (
            <div className="visual-block">
              <span className="label">Visual profile</span>
              {item.visual.designNotes ? <p className="visual-notes">{item.visual.designNotes}</p> : null}
              {item.visual.palette?.length ? (
                <div className="visual-swatches" aria-label="Color palette">
                  {item.visual.palette.map((hex) => (
                    <span key={hex} className="visual-swatch">
                      <span className="visual-dot" style={{ background: hex }} aria-hidden="true" />
                      {hex}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="item-tags">
                {item.visual.theme ? (
                  <Link className="item-tag-pill" href={`/c/${item.category}?theme=${encodeURIComponent(item.visual.theme)}`}>
                    theme:{item.visual.theme}
                  </Link>
                ) : null}
                {(item.visual.aesthetic ?? []).map((a) => (
                  <Link key={a} className="item-tag-pill" href={`/c/${item.category}?aesthetic=${encodeURIComponent(a)}`}>
                    {a}
                  </Link>
                ))}
                {(item.visual.motion ?? []).map((m) => (
                  <Link key={m} className="item-tag-pill" href={`/c/${item.category}?motion=${encodeURIComponent(m)}`}>
                    {m}
                  </Link>
                ))}
                {(item.visual.layout ?? []).map((l) => (
                  <span key={l} className="badge out">
                    {l}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {item.tags.length > 0 ? (
            <div className="item-tags" style={{ marginTop: "var(--primitive-spacing-6)" }}>
              {item.tags.map((t) => (
                <Link key={t} className="item-tag-pill" href={`/search?q=${encodeURIComponent(t)}`}>
                  #{t}
                </Link>
              ))}
            </div>
          ) : null}
          {item.notes ? <p className="lede">{item.notes}</p> : null}
        </div>
        <a className="item-preview" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title}`}>
          {item.thumbnail ? (
            <LazyThumb src={item.thumbnail} alt={`${item.title} homepage`} fill sizes="(max-width: 820px) 100vw, 55vw" priority className="thumb-img" />
          ) : (
            <PixelPlaceholder seed={item.slug} />
          )}
        </a>
      </div>

      {more.length > 0 ? (
        <section style={{ marginTop: "var(--primitive-spacing-12)" }}>
          <div className="section-head">
            <span className="label">More in {cat.name}</span>
            <Link href={`/c/${cat.slug}`}>See all</Link>
          </div>
          <div className="grid">
            {more.map((i) => (
              <ItemTile key={i.slug} item={i} />
            ))}
          </div>
        </section>
      ) : null}

      <nav className="neighbours" aria-label="More in this category">
        {prev ? <Link href={`/item/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link href={`/item/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
    </article>
  );
}
