"use client";

import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { TabList } from "./Tabs";

/** Packs shown per group in the All tab: one full row on desktop. */
const FIRST = 3;

// The open tab lives in the URL hash, so /packs#motion-graphics can be linked. Server HTML always shows All.
const listeners = new Set<() => void>();
const getHash = () => decodeURIComponent(window.location.hash.slice(1));
const getServerHash = () => "";
function subscribeHash(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  // Also hears a <Link> from /packs#group back to /packs, which fires neither event above. Older browsers miss only that case.
  const nav = (window as { navigation?: EventTarget }).navigation;
  nav?.addEventListener("currententrychange", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
    nav?.removeEventListener("currententrychange", cb);
  };
}
function setHash(hash: string) {
  window.history.replaceState(null, "", hash ? `#${hash}` : window.location.pathname + window.location.search);
  listeners.forEach((l) => l());
}

export type PackGroup = {
  slug: string;
  title: string;
  summary: string;
  countLine: string;
  install: ReactNode;
  packs: { slug: string; card: ReactNode }[];
};

/** Tabs on /packs: All, then one per group. Every card is in the HTML from the start; the tabs only hide and show. */
export function PackBrowser({ groups }: { groups: PackGroup[] }) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const uid = useId();

  // A pack slug in the hash opens the group that holds that pack.
  const open = groups.findIndex((g) => g.slug === hash || g.packs.some((p) => p.slug === hash));
  const all = open < 0;
  const panelId = `${uid}-panel`;

  useEffect(() => {
    if (hash && groups.some((g) => g.packs.some((p) => p.slug === hash))) document.getElementById(hash)?.scrollIntoView();
  }, [hash, groups]);

  const total = groups.reduce((n, g) => n + g.packs.length, 0);
  const tabs = [{ slug: "", title: "All", count: total }, ...groups.map((g) => ({ slug: g.slug, title: g.title, count: g.packs.length }))];

  return (
    <>
      <div className="pack-tabs-row">
        <TabList
          label="Pack categories"
          uid={uid}
          active={open + 1}
          onSelect={(i) => setHash(tabs[i].slug)}
          tabs={tabs.map((t) => ({
            id: t.slug || "all",
            panelId,
            label: (
              <>
                {t.title} <span className="pack-tab-count">{t.count}</span>
              </>
            ),
          }))}
        />
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={`${uid}-tab-${tabs[open + 1].slug || "all"}`}>
        {groups.map((g, gi) => {
          const showAll = !all || expanded[g.slug];
          return (
            <section key={g.slug} hidden={!all && gi !== open} aria-labelledby={`${uid}-${g.slug}`}>
              <div className={all ? "pack-group-head all" : "pack-group-head"}>
                <div>
                  <h2 id={`${uid}-${g.slug}`}>{g.title}</h2>
                  <p className="label pack-group-count">{g.countLine}</p>
                  <p className="pack-group-summary" hidden={all}>
                    {g.summary}
                  </p>
                </div>
                <div hidden={all}>{g.install}</div>
              </div>
              <div className="bundle-grid" id={`${uid}-${g.slug}-grid`}>
                {g.packs.map((p, i) => (
                  <div key={p.slug} className="pack-cell" hidden={!showAll && i >= FIRST}>
                    {p.card}
                  </div>
                ))}
              </div>
              {all && g.packs.length > FIRST ? (
                <button
                  type="button"
                  className="btn s pack-group-more"
                  aria-expanded={Boolean(showAll)}
                  aria-controls={`${uid}-${g.slug}-grid`}
                  onClick={() => setExpanded((e) => ({ ...e, [g.slug]: !e[g.slug] }))}
                >
                  <span className="t">
                    {showAll ? "Show fewer" : `Show all ${g.packs.length}`}
                    <span className="sr"> {g.title} packs</span>
                  </span>
                </button>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
