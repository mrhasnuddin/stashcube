import { CONTEXT_LABEL, installPlan, type InstallSource } from "@/lib/install-commands";
import { CommandLine } from "./CommandLine";

/** An item's install lines, grouped by where they are typed, each with its own copy button. */
export function InstallBlock({ item, heading: Heading = "h2" }: { item: InstallSource; heading?: "h2" | "h3" | "p" }) {
  const { mode, groups, note } = installPlan(item);
  return (
    <div className="install-groups">
      {mode === "either" ? <p className="install-helper">Pick one.</p> : null}
      {groups.map((g) => (
        <div key={g.title} className="install-group">
          <Heading className="install-title">{g.title}</Heading>
          {g.helper ? <p className="install-helper">{g.helper}</p> : null}
          {g.commands.map((c) => (
            <CommandLine
              key={c}
              context={g.context}
              command={c}
              showContext={!g.title.includes(CONTEXT_LABEL[g.context])}
            />
          ))}
        </div>
      ))}
      {note ? <p className="install-helper">{note}</p> : null}
    </div>
  );
}
