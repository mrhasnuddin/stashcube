"use client";

import { Children, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Tab = { slug: string; title: string; count: number };

/** Tab strip over server-rendered panels (one child per tab, same order). */
export function PackCategoryTabs({ tabs, children }: { tabs: Tab[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = Children.toArray(children);

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    buttons.current[next]?.focus();
  };

  return (
    <>
      <div className="pack-tabs pack-cat-tabs" role="tablist" aria-label="Skill pack categories" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t.slug}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.slug}`}
            aria-controls={`panel-${t.slug}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {t.title} <span className="pack-cat-tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      {panels.map((panel, i) => (
        <div
          key={tabs[i]?.slug ?? i}
          role="tabpanel"
          id={`panel-${tabs[i]?.slug}`}
          aria-labelledby={`tab-${tabs[i]?.slug}`}
          hidden={i !== active}
        >
          {panel}
        </div>
      ))}
    </>
  );
}
