"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ItemView } from "@/lib/content";
import { LazyThumb } from "./LazyThumb";
import { NewBadge } from "./NewBadge";
import { PixelPlaceholder } from "./pixel";

function authorOf(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "github.com") {
      const owner = parsed.pathname.split("/").filter(Boolean)[0];
      if (owner) return owner;
    }
    return host;
  } catch {
    return url;
  }
}

function badgeOf(install?: string[]): "PLUGIN" | "NPM" | "CLI" | null {
  const first = install?.[0]?.trim();
  if (!first) return null;
  if (first.startsWith("/plugin")) return "PLUGIN";
  if (/^npm\s+/.test(first)) return "NPM";
  return "CLI";
}

async function copyCommand(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

/** Alyn-inspired skill card with inset thumbnail, author handle, quick CLI copy, and category chip. */
export function SkillCard({
  item,
  subLabel,
  priority = false,
}: {
  item: ItemView;
  subLabel: string;
  priority?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const author = authorOf(item.url);
  const initials = author.slice(0, 2);
  const badge = badgeOf(item.install);
  const cmd = item.install?.[0]?.trim();

  const handleCopy = async () => {
    if (!cmd) return;
    const ok = await copyCommand(cmd);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1400);
  };

  return (
    <article className="skill-card">
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />

      <Link href={`/item/${item.slug}`} className="skill-card-link">
        <div className="skill-card-thumb">
          {item.thumbnail ? (
            <LazyThumb
              src={item.thumbnail}
              fill
              sizes="(max-width: 820px) 100vw, 320px"
              priority={priority}
              className="thumb-img"
            />
          ) : (
            <PixelPlaceholder seed={item.slug} />
          )}
          {item.newSince ? (
            <span className="thumb-badges">
              <NewBadge since={item.newSince} />
            </span>
          ) : null}
          {badge ? (
            <span className="skill-badge" data-type={badge}>
              {badge}
            </span>
          ) : null}
        </div>

        <div className="skill-card-body">
          <div className="skill-author">
            <span className="skill-monogram" aria-hidden="true">
              {initials}
            </span>
            <span className="skill-author-handle">{author}</span>
          </div>
          <strong className="skill-card-title">{item.title}</strong>
          <p className="skill-card-desc">{item.description}</p>
        </div>
      </Link>

      <div className="skill-card-foot">
        {cmd ? (
          <button
            type="button"
            className="skill-copy-inline"
            data-copied={copied ? "true" : undefined}
            title={cmd}
            onClick={handleCopy}
          >
            <span aria-hidden="true">$</span>
            <span>{copied ? "Copied" : "Copy CLI"}</span>
          </button>
        ) : (
          <Link href={`/item/${item.slug}`} className="skill-card-more">
            Details →
          </Link>
        )}
        <span className="skill-cat-chip">{subLabel}</span>
      </div>
    </article>
  );
}
