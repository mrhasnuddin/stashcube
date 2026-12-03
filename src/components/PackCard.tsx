import Link from "next/link";
import type { PackView } from "@/lib/packs";
import { CopyButton } from "./CopyButton";
import { PackCoverCanvas } from "./PackCoverCanvas";

export function PackCard({
  pack,
  headingLevel = "h2",
}: {
  pack: PackView;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const copyPayload = pack.cliCommand ?? pack.agentPrompt;
  const previewText = copyPayload.replace(/\s+/g, " ").trim();
  const promptGlyph = pack.cliCommand ? "$" : ">";

  return (
    <article className="bundle-card" id={pack.slug}>
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />

      <Link href={`/packs/${pack.slug}`} className="bundle-cover">
        <PackCoverCanvas slug={pack.slug} category={pack.category} />
        <div className="bundle-cover-scrim">
          <span className="bundle-count">
            {pack.skillCount} {pack.skillCount === 1 ? "SKILL" : "SKILLS"}
            {pack.credit ? ` · ${pack.credit.name.toUpperCase()}` : ""}
          </span>
          <span className="bundle-cover-title">{pack.title}</span>
        </div>
      </Link>

      <div className="bundle-body">
        <Heading className="bundle-title">
          <Link href={`/packs/${pack.slug}`}>{pack.title}</Link>
        </Heading>
        <p className="bundle-desc">{pack.summary}</p>
      </div>

      <div className="bundle-foot">
        <div className="bundle-cmd" title={copyPayload}>
          <span aria-hidden="true">{promptGlyph}</span>
          <code className="cmd-code">{previewText}</code>
        </div>
        <CopyButton text={copyPayload} label="Copy" />
        <Link
          href={`/packs/${pack.slug}`}
          className="bundle-open-btn"
          aria-label={`Open ${pack.title} starter pack`}
          title={`Open ${pack.title}`}
        >
          ↗
        </Link>
      </div>
    </article>
  );
}
