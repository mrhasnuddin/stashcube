import Link from "next/link";
import type { PackView } from "@/lib/packs";
import { LazyThumb } from "./LazyThumb";
import { PackInstall } from "./PackInstall";

export function PackCard({
  pack,
  headingLevel = "h2",
}: {
  pack: PackView;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;

  return (
    <article className="pack-card" id={pack.slug}>
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />

      <header className="pack-head">
        <div className="pack-meta">
          <span className="label">{pack.audience}</span>
          <span className="pack-count">
            {pack.skills.length} {pack.skills.length === 1 ? "skill" : "skills"}
          </span>
        </div>
        <Heading className="pack-title">{pack.title}</Heading>
        <p className="pack-summary">{pack.summary}</p>
      </header>

      <div className="pack-manifest">
        <span className="label pack-manifest-label">Included in install</span>
        <ul className="pack-skill-list">
          {pack.skills.map((skill) => (
            <li key={skill.slug}>
              <Link href={`/item/${skill.slug}`} className="pack-skill-row">
                {skill.thumbnail ? (
                  <span className="pack-skill-thumb">
                    <LazyThumb src={skill.thumbnail} width={40} height={26} />
                  </span>
                ) : (
                  <span className="pack-skill-thumb pack-skill-thumb-empty" aria-hidden="true" />
                )}
                <span className="pack-skill-copy">
                  <strong>{skill.title}</strong>
                  <span>{skill.description}</span>
                </span>
                <span className="pack-skill-arr" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <PackInstall cliCommand={pack.cliCommand} commandsBlock={pack.commandsBlock} agentPrompt={pack.agentPrompt} />
    </article>
  );
}
