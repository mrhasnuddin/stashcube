"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ItemView } from "@/lib/content";
import { copyText } from "@/lib/copy-text";
import { cardInstall } from "@/lib/install-commands";
import { LazyThumb } from "./LazyThumb";
import { NewBadge } from "./NewBadge";
import { PixelPlaceholder } from "./pixel";

const COPIED_MS = 2000;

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

function Shell({ url, cover, title, description, foot }: { url: string; cover?: ReactNode; title: ReactNode; description: string; foot: ReactNode }) {
  const author = authorOf(url);
  return (
    <article className="card">
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      {cover}
      <div className="card-body">
        <div className="skill-author">
          <span className="skill-monogram" aria-hidden="true">
            {author.slice(0, 2)}
          </span>
          <span className="skill-author-handle">{author}</span>
        </div>
        <h3 className="card-title">{title}</h3>
        <p className="card-desc">{description}</p>
        <div className="card-foot">{foot}</div>
      </div>
    </article>
  );
}

function CopyAction({ label, command, name }: { label: string; command: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    if (!(await copyText(command))) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <button type="button" className="card-action" data-copied={copied ? "true" : undefined} onClick={copy}>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
      <span className="sr"> for {name}</span>
    </button>
  );
}

/** A skill with its own item page. The whole card opens it; the footer action copies the command or leads to the steps. */
export function SkillCard({ item, subLabel, priority = false }: { item: ItemView; subLabel: string; priority?: boolean }) {
  const badge = badgeOf(item.install);
  const action = cardInstall(item);
  const href = `/item/${item.slug}`;

  return (
    <Shell
      url={item.url}
      cover={
        <div className="card-cover">
          {item.thumbnail ? (
            <LazyThumb src={item.thumbnail} fill sizes="(max-width: 820px) 100vw, 320px" priority={priority} className="thumb-img" />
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
      }
      title={
        <Link href={href} className="card-link">
          {item.title}
        </Link>
      }
      description={item.description}
      foot={
        <>
          {action.kind === "copy" ? (
            <CopyAction label={action.label} command={action.command} name={item.title} />
          ) : (
            <Link href={href} className="card-action" aria-label={`${action.label.replace(" →", "")} for ${item.title}`}>
              {action.label}
            </Link>
          )}
          <span className="card-tag">{subLabel}</span>
        </>
      }
    />
  );
}

type PackSkill = { name: string; description: string; url: string };

/** A skill written into a pack. It opens its item page when Stashcube has one (`itemHref`), else the maker's page in a new tab. */
export function PackSkillCard({ skill, itemHref }: { skill: PackSkill; itemHref?: string }) {
  return (
    <Shell
      url={skill.url}
      title={
        itemHref ? (
          <Link href={itemHref} className="card-link">
            {skill.name}
          </Link>
        ) : (
          <a href={skill.url} className="card-link" target="_blank" rel="noopener noreferrer">
            {skill.name}
          </a>
        )
      }
      description={skill.description}
      foot={<span className="card-tag">{itemHref ? "View details →" : "Opens in new tab ↗"}</span>}
    />
  );
}
