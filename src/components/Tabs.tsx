"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/** The row of tab buttons on its own, for callers that keep the active tab and the panels themselves. */
export function TabList({
  label,
  tabs,
  active,
  onSelect,
  uid,
  className = "pack-tabs",
}: {
  label: string;
  /** panelId: pass the same id on every tab when they all drive one panel. */
  tabs: { id: string; label: ReactNode; panelId: string }[];
  active: number;
  onSelect: (index: number) => void;
  uid: string;
  className?: string;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight"
        ? (active + 1) % tabs.length
        : e.key === "ArrowLeft"
          ? (active + last) % tabs.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    e.preventDefault();
    onSelect(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`${uid}-tab-${t.id}`}
          aria-controls={t.panelId}
          aria-selected={i === active}
          tabIndex={i === active ? 0 : -1}
          onClick={() => onSelect(i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Tab strip with its panels. Left and Right move between tabs, Home and End jump to the ends. Every panel stays in the HTML. */
export function Tabs({
  label,
  tabs,
  className,
}: {
  label: string;
  tabs: { id: string; label: string; panel: ReactNode }[];
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const uid = useId();
  const panelId = (id: string) => `${uid}-panel-${id}`;

  return (
    <>
      <TabList
        label={label}
        tabs={tabs.map((t) => ({ id: t.id, label: t.label, panelId: panelId(t.id) }))}
        active={active}
        onSelect={setActive}
        uid={uid}
        className={className}
      />
      {tabs.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={panelId(t.id)}
          aria-labelledby={`${uid}-tab-${t.id}`}
          className="tab-panel"
          hidden={i !== active}
        >
          {t.panel}
        </div>
      ))}
    </>
  );
}
