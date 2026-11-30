"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NewBadge } from "./NewBadge";
import { PixelCells } from "./PixelCells";
import { SearchBox } from "./SearchBox";
import { LogoTile, PixelArrow } from "./pixel";

type NavCategory = {
  slug: string;
  name: string;
  count: number;
  newSince: string | null;
};

type NavGroup = {
  slug: string;
  name: string;
  categories: NavCategory[];
};

export function TopNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const closeMenus = () => {
    setMegaOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="topbar" ref={wrapRef}>
      <div className="topbar-inner">
        <div className="topnav-left">
          <Link className="brand" href="/" aria-label="Stashcube home" onClick={closeMenus}>
            <LogoTile size={28} />
            <span className="wm">
              stash<b>cube</b>
            </span>
          </Link>

          <nav className="topnav-links" aria-label="Primary">
            <button
              type="button"
              className="topnav-link topnav-trigger"
              aria-expanded={megaOpen}
              aria-controls="library-mega-menu"
              data-open={megaOpen}
              onClick={() => setMegaOpen((o) => !o)}
            >
              <span>Library</span>
              <span className="topnav-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            <Link
              className="topnav-link"
              href="/c/skills"
              aria-current={pathname.startsWith("/c/skills") ? "page" : undefined}
              onClick={closeMenus}
            >
              Skills
            </Link>
            <Link
              className="topnav-link"
              href="/packs"
              aria-current={pathname === "/packs" ? "page" : undefined}
              onClick={closeMenus}
            >
              Starter packs
            </Link>
            <Link
              className="topnav-link"
              href="/c/inspiration"
              aria-current={pathname.startsWith("/c/inspiration") ? "page" : undefined}
              onClick={closeMenus}
            >
              Web inspo
            </Link>
            <Link
              className="topnav-link"
              href="/agents"
              aria-current={pathname === "/agents" ? "page" : undefined}
              onClick={closeMenus}
            >
              MCP and agents
            </Link>
          </nav>
        </div>

        <div className="topnav-right">
          <SearchBox />
          <Link
            className="topnav-link"
            href="/new"
            aria-current={pathname === "/new" ? "page" : undefined}
            onClick={closeMenus}
          >
            New
          </Link>
          <Link className="btn p topnav-cta" href="/c/ui" onClick={closeMenus}>
            <span className="t">
              Browse <PixelArrow />
            </span>
            <PixelCells kind="btn" />
          </Link>
        </div>

        <button
          type="button"
          className="btn s topnav-mobile-btn"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileOpen((o) => !o)}
        >
          <span className="t">{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {megaOpen ? (
        <div id="library-mega-menu" className="mega-menu" role="region" aria-label="Library categories">
          <div className="mega-menu-inner">
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            {groups.map((g) => (
              <div className="mega-col" key={g.slug}>
                <span className="label mega-col-head">{g.name}</span>
                <ul>
                  {g.categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/c/${c.slug}`}
                        className="mega-link"
                        aria-current={pathname.startsWith(`/c/${c.slug}`) ? "page" : undefined}
                        onClick={closeMenus}
                      >
                        <span className="mega-link-name">{c.name}</span>
                        <span className="mega-link-meta">
                          <NewBadge since={c.newSince} />
                          <span className="mono-count">{c.count}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {mobileOpen ? (
        <div id="mobile-nav-drawer" className="mobile-drawer">
          <div className="mobile-drawer-search">
            <SearchBox />
          </div>
          <div className="mobile-drawer-primary">
            <Link href="/c/skills" className="mobile-nav-item" onClick={closeMenus}>
              Skills
            </Link>
            <Link href="/packs" className="mobile-nav-item" onClick={closeMenus}>
              Starter packs
            </Link>
            <Link href="/c/inspiration" className="mobile-nav-item" onClick={closeMenus}>
              Web inspo
            </Link>
            <Link href="/agents" className="mobile-nav-item" onClick={closeMenus}>
              MCP and agents
            </Link>
            <Link href="/new" className="mobile-nav-item" onClick={closeMenus}>
              Recently added
            </Link>
          </div>
          <div className="mobile-drawer-groups">
            {groups.map((g) => (
              <div key={g.slug} className="mobile-group">
                <span className="label">{g.name}</span>
                <div className="mobile-group-links">
                  {g.categories.map((c) => (
                    <Link key={c.slug} href={`/c/${c.slug}`} className="mobile-cat-link" onClick={closeMenus}>
                      <span>{c.name}</span>
                      <span className="mono-count">{c.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
