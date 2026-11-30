"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ItemView, Subcategory } from "@/lib/content";
import { getSearch, getServerSearch, replaceSearch, subscribeSearch } from "@/lib/url-search";
import { ItemCollection } from "./ItemCollection";
import { ViewToggle } from "./ViewToggle";

const THEME_ORDER = ["dark", "light", "mixed"] as const;

const FACET_LABELS: Record<string, string> = {
  dark: "Dark",
  light: "Light",
  mixed: "Mixed",
  minimal: "Minimal",
  editorial: "Editorial",
  brutalist: "Brutalist",
  "kinetic-3d": "Kinetic 3D",
  technical: "Technical",
  industrial: "Industrial",
  luxury: "Luxury",
  playful: "Playful",
  webgl: "WebGL",
  "scroll-scrub": "Scroll scrub",
  "shader-bg": "Shader bg",
  "micro-interactions": "Micro-interactions",
  "static-crisp": "Static crisp",
};

const labelFor = (slug: string) => FACET_LABELS[slug] ?? slug;

/** Category gallery with sub-category capsule tabs and optional visual filter chips. */
export function Gallery({ items, subcategories }: { items: ItemView[]; subcategories: Subcategory[] }) {
  const search = useSyncExternalStore(subscribeSearch, getSearch, getServerSearch);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const subParam = params.get("sub");
  const sub = subParam && subcategories.some((s) => s.slug === subParam) ? subParam : null;
  const tags = useMemo(() => params.getAll("tag"), [params]);
  const theme = params.get("theme");
  const aesthetic = params.get("aesthetic");
  const motion = params.get("motion");

  const setParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
    replaceSearch(next.toString());
  };

  const toggleParam = (key: string, val: string) => {
    setParam(key, params.get(key) === val ? null : val);
  };

  const removeTag = (t: string) => {
    const next = new URLSearchParams(params);
    next.delete("tag");
    tags.filter((x) => x !== t).forEach((x) => next.append("tag", x));
    replaceSearch(next.toString());
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams(params);
    next.delete("tag");
    next.delete("theme");
    next.delete("aesthetic");
    next.delete("motion");
    replaceSearch(next.toString());
  };

  // Subcategory counts
  const subCounts = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((i) => {
      i.subs.forEach((s) => map.set(s, (map.get(s) ?? 0) + 1));
    });
    return map;
  }, [items]);

  const scoped = useMemo(() => (sub ? items.filter((i) => i.subs.includes(sub)) : items), [items, sub]);

  const hasVisual = useMemo(() => items.some((i) => Boolean(i.visual)), [items]);

  const themeOptions = useMemo(() => {
    if (!hasVisual) return [];
    const counts = new Map<string, number>();
    for (const item of scoped) {
      if (item.visual?.theme) {
        counts.set(item.visual.theme, (counts.get(item.visual.theme) ?? 0) + 1);
      }
    }
    return THEME_ORDER.map((t) => ({ slug: t, count: counts.get(t) ?? 0 })).filter(
      (x) => x.count > 0 || x.slug === theme,
    );
  }, [hasVisual, scoped, theme]);

  const aestheticOptions = useMemo(() => {
    if (!hasVisual) return [];
    const counts = new Map<string, number>();
    for (const item of scoped) {
      for (const a of item.visual?.aesthetic ?? []) {
        counts.set(a, (counts.get(a) ?? 0) + 1);
      }
    }
    if (aesthetic && !counts.has(aesthetic)) counts.set(aesthetic, 0);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([slug, count]) => ({ slug, count }));
  }, [hasVisual, scoped, aesthetic]);

  const shown = useMemo(
    () =>
      scoped.filter(
        (i) =>
          tags.every((t) => i.tags.includes(t)) &&
          (!theme || i.visual?.theme === theme) &&
          (!aesthetic || (i.visual?.aesthetic ?? []).includes(aesthetic)) &&
          (!motion || (i.visual?.motion ?? []).includes(motion)),
      ),
    [scoped, tags, theme, aesthetic, motion],
  );

  const hasActiveChips = tags.length > 0 || Boolean(theme) || Boolean(aesthetic) || Boolean(motion);

  return (
    <>
      {subcategories.length > 0 ? (
        <div className="filter-nav capsule-style" role="group" aria-label="Sub-category filter">
          <button
            type="button"
            className="filter-capsule"
            aria-pressed={sub === null}
            onClick={() => setParam("sub", null)}
          >
            <span className="capsule-name">All</span>
            <span className="capsule-count">{items.length}</span>
          </button>
          {subcategories.map((s) => {
            const count = subCounts.get(s.slug) ?? 0;
            return (
              <button
                key={s.slug}
                type="button"
                className="filter-capsule"
                aria-pressed={sub === s.slug}
                onClick={() => setParam("sub", s.slug)}
              >
                <span className="capsule-name">{s.name}</span>
                {count > 0 ? <span className="capsule-count">{count}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {hasVisual && (themeOptions.length > 0 || aestheticOptions.length > 0) ? (
        <div className="visual-filter-bar" role="group" aria-label="Visual filters">
          {themeOptions.map((t) => (
            <button
              key={t.slug}
              type="button"
              className="visual-chip"
              aria-pressed={theme === t.slug}
              onClick={() => toggleParam("theme", t.slug)}
            >
              <span>{labelFor(t.slug)}</span>
              <span className="visual-chip-count">{t.count}</span>
            </button>
          ))}
          {themeOptions.length > 0 && aestheticOptions.length > 0 ? (
            <span className="visual-sep" aria-hidden="true" />
          ) : null}
          {aestheticOptions.map((a) => (
            <button
              key={a.slug}
              type="button"
              className="visual-chip"
              aria-pressed={aesthetic === a.slug}
              onClick={() => toggleParam("aesthetic", a.slug)}
            >
              <span>{labelFor(a.slug)}</span>
              <span className="visual-chip-count">{a.count}</span>
            </button>
          ))}
        </div>
      ) : null}

      {hasActiveChips ? (
        <div className="active-tag-bar">
          <span className="label">Filtered by:</span>
          {theme ? (
            <button type="button" className="active-tag-chip" onClick={() => setParam("theme", null)}>
              theme:{labelFor(theme)} <span className="remove-x">×</span>
            </button>
          ) : null}
          {aesthetic ? (
            <button type="button" className="active-tag-chip" onClick={() => setParam("aesthetic", null)}>
              style:{labelFor(aesthetic)} <span className="remove-x">×</span>
            </button>
          ) : null}
          {motion ? (
            <button type="button" className="active-tag-chip" onClick={() => setParam("motion", null)}>
              motion:{labelFor(motion)} <span className="remove-x">×</span>
            </button>
          ) : null}
          {tags.map((t) => (
            <button key={t} type="button" className="active-tag-chip" onClick={() => removeTag(t)}>
              #{t} <span className="remove-x">×</span>
            </button>
          ))}
          <button type="button" className="clear-tags-btn" onClick={clearAllFilters}>
            Clear
          </button>
        </div>
      ) : null}

      <div className="listing-bar">
        <p className="label result-count" aria-live="polite">
          {shown.length === items.length ? `${items.length} ${items.length === 1 ? "link" : "links"}` : `${shown.length} of ${items.length} links`}
        </p>
        <ViewToggle />
      </div>

      {shown.length > 0 ? (
        <ItemCollection items={shown} showCategory={false} />
      ) : (
        <p className="empty">Nothing matches those filters. Clear a filter or switch sub-category.</p>
      )}
    </>
  );
}
