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

type MenuKind = "skills" | "library" | null;

export function TopNav({
  groups,
  packCount,
  skillCount,
}: {
  groups: NavGroup[];
  packCount: number;
  skillCount: number;
}) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<MenuKind>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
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
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const toggleMenu = (kind: Exclude<MenuKind, null>) => {
    setOpenMenu((prev) => (prev === kind ? null : kind));
  };

  const skillsOpen = openMenu === "skills";
  const libraryOpen = openMenu === "library";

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
              aria-expanded={skillsOpen}
              aria-controls="skills-dropdown"
              data-open={skillsOpen}
              onClick={() => toggleMenu("skills")}
            >
              <span>Skills</span>
              <span className="topnav-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            <button
              type="button"
              className="topnav-link topnav-trigger"
              aria-expanded={libraryOpen}
              aria-controls="library-mega-menu"
              data-open={libraryOpen}
              onClick={() => toggleMenu("library")}
            >
              <span>Library</span>
              <span className="topnav-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            <Link
              className="topnav-link"
              href="/agents"
              aria-current={pathname === "/agents" ? "page" : undefined}
              onClick={closeMenus}
            >
              MCP
            </Link>
          </nav>
        </div>

        <div className="topnav-right">
          <SearchBox />
          <Link className="btn p topnav-cta" href="/agents" onClick={closeMenus}>
            <span className="t">
              Get MCP <PixelArrow />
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

      {skillsOpen ? (
        <div id="skills-dropdown" className="mega-menu" role="region" aria-label="Agent skill routes">
          <div className="mega-menu-inner skills-drop-panel">
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <i className="c" aria-hidden="true" />
            <div className="skills-drop-grid">
              <Link href="/packs" className="drop-route" onClick={closeMenus}>
                <span className="label">Route A · Bundled</span>
                <strong>Starter packs ({packCount})</strong>
                <span>Ready-to-install skill packs grouped by job, each with its own subpage and CLI line.</span>
              </Link>
              <Link href="/c/skills" className="drop-route" onClick={closeMenus}>
                <span className="label">Route B · Self-browse</span>
                <strong>Browse all skills ({skillCount})</strong>
                <span>Filter individual agent skills by domain, copy one install line, or inspect each resource.</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {libraryOpen ? (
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
            <Link href="/packs" className="mobile-nav-item" onClick={closeMenus}>
              Starter packs ({packCount})
            </Link>
            <Link href="/c/skills" className="mobile-nav-item" onClick={closeMenus}>
              Browse skills ({skillCount})
            </Link>
            <Link href="/c/inspiration" className="mobile-nav-item" onClick={closeMenus}>
              Web inspo
            </Link>
            <Link href="/agents" className="mobile-nav-item" onClick={closeMenus}>
              Get MCP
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
