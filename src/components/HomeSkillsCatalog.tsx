"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ItemView, Subcategory } from "@/lib/content";
import { SkillCard } from "./SkillCard";
import { SkillCardSkeleton } from "./Skeletons";

const INITIAL_LIMIT = 12;
const CATALOG_BATCH = 16;

export function HomeSkillsCatalog({
  skills,
  subcategories,
}: {
  skills: ItemView[];
  subcategories: Subcategory[];
}) {
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const subNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subcategories) map.set(s.slug, s.name);
    return map;
  }, [subcategories]);

  const subCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const skill of skills) {
      for (const s of skill.subs) {
        counts.set(s, (counts.get(s) ?? 0) + 1);
      }
    }
    return counts;
  }, [skills]);

  const visibleSubcategories = useMemo(
    () => subcategories.filter((s) => (subCounts.get(s.slug) ?? 0) > 0),
    [subcategories, subCounts],
  );

  const trimmedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return skills.filter((item) => {
      if (activeSub && !item.subs.includes(activeSub)) return false;
      if (!trimmedQuery) return true;
      return (
        item.title.toLowerCase().includes(trimmedQuery) ||
        item.description.toLowerCase().includes(trimmedQuery) ||
        item.tags.some((t) => t.toLowerCase().includes(trimmedQuery))
      );
    });
  }, [skills, activeSub, trimmedQuery]);

  const isCollapsedDefault = activeSub === null && trimmedQuery === "" && !expanded;
  const filterKey = `${activeSub ?? "all"}:${trimmedQuery}:${expanded ? 1 : 0}:${filtered.length}`;
  const [batch, setBatch] = useState({ key: filterKey, count: CATALOG_BATCH });

  const visibleCount = isCollapsedDefault
    ? Math.min(INITIAL_LIMIT, filtered.length)
    : batch.key === filterKey
      ? Math.min(batch.count, filtered.length)
      : Math.min(CATALOG_BATCH, filtered.length);
  const hasMore = !isCollapsedDefault && visibleCount < filtered.length;
  const shown = filtered.slice(0, visibleCount);

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() =>
        setBatch({ key: filterKey, count: filtered.length }),
      );
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBatch((prev) => {
            const current = prev.key === filterKey ? prev.count : CATALOG_BATCH;
            return { key: filterKey, count: Math.min(filtered.length, current + CATALOG_BATCH) };
          });
        }
      },
      { rootMargin: "320px 0px", threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filterKey, filtered.length]);

  return (
    <section id="skills-catalogue" className="home-catalog">
      <div className="section-head">
        <span className="label">Self-browse skills · {skills.length} curated agent skills</span>
        <Link href="/c/skills">Open full directory →</Link>
      </div>

      <div className="catalog-controls">
        <div className="filter-nav capsule-style" role="group" aria-label="Filter skills by category">
          <button
            type="button"
            className="filter-capsule"
            aria-pressed={activeSub === null}
            onClick={() => setActiveSub(null)}
          >
            <span className="capsule-name">All</span>
            <span className="capsule-count">{skills.length}</span>
          </button>
          {visibleSubcategories.map((s) => (
            <button
              key={s.slug}
              type="button"
              className="filter-capsule"
              aria-pressed={activeSub === s.slug}
              onClick={() => setActiveSub(s.slug)}
            >
              <span className="capsule-name">{s.name}</span>
              <span className="capsule-count">{subCounts.get(s.slug) ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="catalog-search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter skills..."
            aria-label="Filter skills"
          />
          {query ? (
            <button
              type="button"
              className="catalog-search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
            >
              ×
            </button>
          ) : null}
        </div>
      </div>

      {shown.length > 0 ? (
        <div className="catalog-grid">
          {shown.map((item) => {
            const subSlug = item.subs[0] ?? item.subcategory ?? "";
            const subName = subNameBySlug.get(subSlug) ?? item.categoryName ?? "Agent skill";
            return <SkillCard key={item.slug} item={item} subLabel={subName} />;
          })}
        </div>
      ) : (
        <p className="empty">No skills match &ldquo;{query}&rdquo;. Clear the search or switch category.</p>
      )}

      {hasMore ? (
        <div ref={sentinelRef} className="catalog-grid skel-sentinel" aria-busy="true" aria-label="Loading more skills">
          <SkillCardSkeleton />
          <SkillCardSkeleton />
          <SkillCardSkeleton />
          <SkillCardSkeleton />
        </div>
      ) : null}

      {isCollapsedDefault && filtered.length > INITIAL_LIMIT ? (
        <div className="catalog-more">
          <button type="button" className="btn s" onClick={() => setExpanded(true)}>
            <span className="t">Show all {skills.length} skills</span>
          </button>
          <Link href="/c/skills" className="catalog-dir-link">
            or open full directory →
          </Link>
        </div>
      ) : null}
    </section>
  );
}
