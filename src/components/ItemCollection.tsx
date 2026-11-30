"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ItemView } from "@/lib/content";
import { getServerView, getView, subscribeView } from "@/lib/view-mode";
import { ItemList } from "./ItemList";
import { ItemTile } from "./ItemTile";
import { ListRowSkeleton, TileSkeleton } from "./Skeletons";

const BATCH_SIZE = 24;

/** Renders links as tiles or as a list, following the shared view switch and lazy-loading batches on scroll. */
export function ItemCollection({ items, showCategory = true }: { items: ItemView[]; showCategory?: boolean }) {
  const mode = useSyncExternalStore(subscribeView, getView, getServerView);
  const listKey = `${items.length}:${items[0]?.slug ?? ""}:${items[items.length - 1]?.slug ?? ""}`;
  const [batch, setBatch] = useState({ key: listKey, count: BATCH_SIZE });
  const sentinelRef = useRef<HTMLDivElement>(null);

  const visibleCount = batch.key === listKey ? Math.min(batch.count, items.length) : Math.min(BATCH_SIZE, items.length);
  const hasMore = visibleCount < items.length;
  const visibleItems = items.slice(0, visibleCount);

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() =>
        setBatch({ key: listKey, count: items.length }),
      );
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBatch((prev) => {
            const current = prev.key === listKey ? prev.count : BATCH_SIZE;
            return { key: listKey, count: Math.min(items.length, current + BATCH_SIZE) };
          });
        }
      },
      { rootMargin: "320px 0px", threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, listKey, items.length, mode]);

  return (
    <>
      {mode === "list" ? (
        <ItemList items={visibleItems} showCategory={showCategory} />
      ) : (
        <div className="grid">
          {visibleItems.map((i, n) => (
            <ItemTile key={i.slug} item={i} priority={n < 4} />
          ))}
        </div>
      )}

      {hasMore ? (
        <div ref={sentinelRef} className="skel-sentinel" aria-busy="true" aria-label="Loading more links">
          {mode === "list" ? (
            <ul className="list">
              <ListRowSkeleton />
              <ListRowSkeleton />
              <ListRowSkeleton />
            </ul>
          ) : (
            <div className="grid">
              <TileSkeleton />
              <TileSkeleton />
              <TileSkeleton />
              <TileSkeleton />
            </div>
          )}
        </div>
      ) : null}
    </>
  );
}
