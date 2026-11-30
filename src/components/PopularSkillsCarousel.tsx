import Link from "next/link";
import type { ItemView } from "@/lib/content";
import { LazyThumb } from "./LazyThumb";
import { PixelPlaceholder } from "./pixel";

function PeekCards({
  items,
  subNameBySlug,
  isDup = false,
}: {
  items: ItemView[];
  subNameBySlug: Record<string, string>;
  isDup?: boolean;
}) {
  return (
    <div className={isDup ? "peek-group peek-dup" : "peek-group"} aria-hidden={isDup || undefined}>
      {items.map((item, idx) => {
        const subSlug = item.subs[0] ?? item.subcategory ?? "";
        const subLabel = subNameBySlug[subSlug] ?? "Agent Skill";
        return (
          <Link
            key={isDup ? `dup-${item.slug}` : item.slug}
            href={`/item/${item.slug}`}
            className="peek-card"
            tabIndex={isDup ? -1 : undefined}
          >
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />

            <div className="peek-thumb">
              {item.thumbnail ? (
                <LazyThumb
                  src={item.thumbnail}
                  fill
                  sizes="264px"
                  priority={idx < 4 && !isDup}
                  rootMargin="240px 600px"
                  className="thumb-img"
                />
              ) : (
                <PixelPlaceholder seed={item.slug} />
              )}
              <span className="peek-rank">#{String(idx + 1).padStart(2, "0")}</span>
              {item.install?.length ? <span className="peek-cli">CLI</span> : null}
            </div>

            <div className="peek-body">
              <strong className="peek-title">{item.title}</strong>
              <p className="peek-desc">{item.description}</p>
              <div className="peek-foot">
                <span>{subLabel}</span>
                <span className="peek-arr" aria-hidden="true">
                  →
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function PopularSkillsCarousel({
  items,
  totalSkills,
  subNameBySlug,
}: {
  items: ItemView[];
  totalSkills: number;
  subNameBySlug: Record<string, string>;
}) {
  if (items.length === 0) return null;

  return (
    <section className="skills-peek" aria-label="Popular skills">
      <div className="peek-head">
        <span className="label peek-kicker">
          <i className="hero-dot" aria-hidden="true" />
          Popular skills
        </span>
        <Link href="#skills-catalogue" className="peek-all">
          Browse all {totalSkills} skills →
        </Link>
      </div>

      <div className="peek-viewport">
        <div className="peek-track">
          <PeekCards items={items} subNameBySlug={subNameBySlug} />
          <PeekCards items={items} subNameBySlug={subNameBySlug} isDup />
        </div>
      </div>
    </section>
  );
}
