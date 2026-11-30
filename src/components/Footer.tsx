import Link from "next/link";
import { DeanStudioLink } from "./DeanStudioLink";
import { LogoTile } from "./pixel";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link className="brand" href="/" aria-label="Stashcube home">
            <LogoTile size={24} />
            <span className="wm">
              stash<b>cube</b>
            </span>
          </Link>
          <span className="label">
            Curated by <DeanStudioLink />
          </span>
        </div>
        <nav className="site-footer-links" aria-label="Footer">
          <Link href="/packs">Starter packs</Link>
          <Link href="/c/inspiration">Web inspo</Link>
          <Link href="/agents">MCP and agents</Link>
          <Link href="/new">Recently added</Link>
          <Link href="/changelog">Changelog</Link>
          <Link href="/about">About</Link>
          <a href="/SKILL.md" target="_blank" rel="noopener noreferrer">
            SKILL.md
          </a>
          <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
            llms.txt
          </a>
          <a href="/mcp" target="_blank" rel="noopener noreferrer">
            /mcp
          </a>
        </nav>
      </div>
    </footer>
  );
}
