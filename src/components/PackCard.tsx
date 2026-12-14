import Link from "next/link";
import type { PackView } from "@/lib/packs";
import { plural } from "@/lib/plural";
import { CommandLine } from "./CommandLine";
import { CopyButton } from "./CopyButton";
import { PackCoverCanvas } from "./PackCoverCanvas";

/** The whole card opens the pack. Only the Copy button in the footer sits above that link. */
export function PackCard({
  pack,
  headingLevel = "h2",
}: {
  pack: PackView;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;

  return (
    <article className="card bundle-card" id={pack.slug}>
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />

      <div className="card-cover">
        <PackCoverCanvas slug={pack.slug} category={pack.category} />
        <div className="bundle-cover-scrim">
          <span className="bundle-count">
            {plural(pack.skillCount, "skill")}
            {pack.credit ? ` · ${pack.credit.name}` : ""}
          </span>
        </div>
      </div>

      <div className="card-body">
        <Heading className="card-title">
          <Link href={`/packs/${pack.slug}`} className="card-link">
            {pack.title}
          </Link>
        </Heading>
        <p className="card-desc">{pack.summary}</p>
        <div className="card-foot">
          {pack.commands.length === 1 ? (
            <CommandLine context="terminal" command={pack.commands[0]} showContext={false} />
          ) : pack.commands.length ? (
            <>
              <span className="card-tag">{plural(pack.commands.length, "command")}</span>
              <span className="card-go" aria-hidden="true">
                View commands →
              </span>
            </>
          ) : (
            <CopyButton text={pack.agentPrompt} label="Copy agent prompt" />
          )}
        </div>
      </div>
    </article>
  );
}
