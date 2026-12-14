"use client";

import { useState } from "react";
import { packInstallCaption } from "@/lib/install-commands";
import { rewriteRunner, type PackageRunner } from "@/lib/runner";
import { CommandLine } from "./CommandLine";
import { Tabs } from "./Tabs";

const RUNNERS: PackageRunner[] = ["npx", "pnpm", "bunx"];

function PackCommands({ commands, caption }: { commands: string[]; caption: string }) {
  const [runner, setRunner] = useState<PackageRunner>("npx");
  return (
    <>
      <div className="agent-install-options" role="group" aria-label="Package runner">
        {RUNNERS.map((r) => (
          <button key={r} type="button" className="runner-pill" aria-pressed={runner === r} onClick={() => setRunner(r)}>
            {r}
          </button>
        ))}
      </div>
      <p className="install-helper">{caption}</p>
      {commands.map((c) => {
        const command = rewriteRunner(c, runner);
        return <CommandLine key={command} context="terminal" command={command} showContext={false} />;
      })}
    </>
  );
}

/** How to install one pack: its commands, one copy button each, or a prompt for an AI agent. */
export function PackInstall({
  commands,
  skillCount,
  agentPrompt,
}: {
  commands: string[];
  skillCount: number;
  agentPrompt: string;
}) {
  const caption = packInstallCaption(commands.length, skillCount);
  if (!commands.length) {
    return (
      <div className="pack-install">
        <CommandLine context="agent-chat" command={agentPrompt} caption={caption} />
      </div>
    );
  }
  return (
    <div className="pack-install">
      <Tabs
        label="Install format"
        tabs={[
          { id: "terminal", label: "Terminal", panel: <PackCommands commands={commands} caption={caption} /> },
          {
            id: "prompt",
            label: "Agent prompt",
            panel: <CommandLine context="agent-chat" command={agentPrompt} caption="Paste into your AI agent's chat." />,
          },
        ]}
      />
    </div>
  );
}
