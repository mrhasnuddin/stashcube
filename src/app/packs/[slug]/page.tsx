import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PackInstall } from "@/components/PackInstall";
import { PageHeader } from "@/components/PageHeader";
import { SkillCard } from "@/components/SkillCard";
import { getCategory } from "@/lib/content";
import { packThemeFor } from "@/lib/pack-themes";
import { allPacks, getPack, getPackCategory } from "@/lib/packs";
import { SITE_URL, pageMeta, safeJsonLd } from "@/lib/site";

export function generateStaticParams() {
  return allPacks().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/packs/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const pack = getPack(slug);
  if (!pack) return {};
  return pageMeta({
    title: pack.title,
    description: `${pack.summary} Install ${pack.skillCount} curated agent skills in one command.`,
    path: `/packs/${pack.slug}`,
  });
}

export default async function PackDetailPage(props: PageProps<"/packs/[slug]">) {
  const { slug } = await props.params;
  const pack = getPack(slug);
  if (!pack) notFound();

  const category = getPackCategory(pack.category)!;
  const packs = allPacks().filter((p) => p.category === pack.category);
  const categoryHref = `/packs#${category.slug}`;
  const theme = packThemeFor(pack.slug, pack.category);
  const skillsCategory = getCategory("skills");
  const subNameBySlug = new Map((skillsCategory?.subcategories ?? []).map((s) => [s.slug, s.name]));
  const cols = pack.skillCount === 4 ? "4" : "3";
  const listed = pack.inlineSkills.length
    ? pack.inlineSkills.map((s) => ({
        name: s.name,
        description: s.description,
        url: s.url,
      }))
    : pack.skills.map((s) => ({
        name: s.title,
        description: s.description,
        url: `${SITE_URL}/item/${s.slug}`,
      }));

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Starter packs",
            item: `${SITE_URL}/packs`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.title,
            item: `${SITE_URL}${categoryHref}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: pack.title,
            item: `${SITE_URL}/packs/${pack.slug}`,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: pack.title,
        description: pack.summary,
        url: `${SITE_URL}/packs/${pack.slug}`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: listed.length,
          itemListElement: listed.map((skill, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: skill.name,
            description: skill.description,
            url: skill.url,
          })),
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageHeader
        trail={[
          { label: "Starter packs", href: "/packs" },
          { label: category.title, href: categoryHref },
          { label: pack.title },
        ]}
      />

      <div className="pack-sub-chrome">
        <Link href={categoryHref} className="btn s pack-back-btn">
          <span className="t">← {category.title}</span>
        </Link>
        <nav className="pack-switcher-pills" aria-label={`Switch ${category.title} pack`}>
          {packs.map((p) => (
            <Link
              key={p.slug}
              href={`/packs/${p.slug}`}
              className="pack-switch-pill"
              aria-current={p.slug === pack.slug ? "page" : undefined}
            >
              {p.title}
            </Link>
          ))}
        </nav>
      </div>

      <section className="pack-hero-card">
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />
        <i className="c" aria-hidden="true" />

        <div className="pack-hero-meta">
          <div className="pack-hero-swatch-row">
            <span className="pack-accent-strip" aria-hidden="true">
              {theme.ramp.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            <span className="label">
              {pack.audience} · {pack.skillCount} {pack.skillCount === 1 ? "skill" : "skills"}
            </span>
          </div>
          <h1>{pack.title}</h1>
          <p>{pack.summary}</p>
          {pack.credit ? (
            <p className="pack-credit">
              Skills by <a href={pack.credit.url}>{pack.credit.name}</a>
              {pack.repo ? (
                <>
                  {" · "}
                  <a href={pack.repo}>View repo</a>
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        <PackInstall cliCommand={pack.cliCommand} commandsBlock={pack.commandsBlock} agentPrompt={pack.agentPrompt} />
      </section>

      <section aria-labelledby="pack-skills-heading">
        <div className="pack-sub-grid-head">
          <h2 id="pack-skills-heading">
            {pack.skillCount} {pack.skillCount === 1 ? "skill" : "skills"} in this pack.
          </h2>
          <span className="label">
            {pack.cliCommand
              ? `One command installs all ${pack.skillCount} skills`
              : "Use the agent prompt above to install"}
          </span>
        </div>

        {pack.inlineSkills.length ? (
          <ol className="pack-inline-skills">
            {pack.inlineSkills.map((skill) => (
              <li key={skill.name}>
                <a href={skill.url}>
                  <code>{skill.name}</code>
                </a>
                <p>{skill.description}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="catalog-grid pack-skills-grid" data-cols={cols}>
            {pack.skills.map((skill, idx) => {
              const subSlug = skill.subs[0] ?? skill.subcategory ?? "";
              const subLabel = subNameBySlug.get(subSlug) ?? skill.categoryName ?? "Agent skill";
              return <SkillCard key={skill.slug} item={skill} subLabel={subLabel} priority={idx < 4} />;
            })}
          </div>
        )}

        {pack.alternatives.length || pack.tools.length || pack.inspirations.length ? (
          <div className="pack-companions">
            {pack.alternatives.length > 0 ? (
              <div>
                <span className="label pack-companion-label">
                  Related alternatives · Alternatives your agent can compare
                </span>
                <div className="pack-alt-strip">
                  {pack.alternatives.map((alt) => (
                    <Link key={alt.slug} href={`/item/${alt.slug}`} className="pack-alt-pill">
                      {alt.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {pack.tools.length || pack.inspirations.length ? (
              <div className="pack-companion-cols">
                <div className="pack-companion-box">
                  <span className="label">Companion tools</span>
                  <div className="pack-pill-list">
                    {pack.tools.map((tool) => (
                      <Link key={tool.slug} href={`/item/${tool.slug}`}>
                        {tool.title}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pack-companion-box">
                  <span className="label">Web inspiration</span>
                  <div className="pack-pill-list">
                    {pack.inspirations.map((inspo) => (
                      <Link key={inspo.slug} href={`/item/${inspo.slug}`}>
                        {inspo.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </>
  );
}
