"use client";

import { useState } from "react";
import { rewriteRunner, type PackageRunner } from "@/lib/runner";
import { CopyButton } from "./CopyButton";

type Mode = "cli" | "prompt" | "commands";

const RUNNERS: PackageRunner[] = ["npx", "pnpm", "bunx"];

export function PackInstall({
  cliCommand,
  commandsBlock,
  agentPrompt,
}: {
  cliCommand: string | null;
  commandsBlock: string;
  agentPrompt: string;
}) {
  const [mode, setMode] = useState<Mode>(cliCommand ? "cli" : "prompt");
  const [runner, setRunner] = useState<PackageRunner>("npx");

  const activeText =
    mode === "cli" && cliCommand
      ? rewriteRunner(cliCommand, runner)
      : mode === "commands"
        ? commandsBlock
        : agentPrompt;

  const previewText = activeText.replace(/\s+/g, " ").trim();

  return (
    <div className="pack-install">
      <div className="pack-install-head">
        <div className="pack-tabs" role="tablist" aria-label="Install format">
          {cliCommand ? (
            <>
              <button type="button" role="tab" aria-selected={mode === "cli"} onClick={() => setMode("cli")}>
                CLI
              </button>
              <button type="button" role="tab" aria-selected={mode === "prompt"} onClick={() => setMode("prompt")}>
                Agent Prompt
              </button>
            </>
          ) : (
            <>
              <button type="button" role="tab" aria-selected={mode === "prompt"} onClick={() => setMode("prompt")}>
                Agent Prompt
              </button>
              <button type="button" role="tab" aria-selected={mode === "commands"} onClick={() => setMode("commands")}>
                Commands
              </button>
            </>
          )}
        </div>
        {mode === "cli" && cliCommand ? (
          <div className="pack-runners" role="group" aria-label="Package runner">
            {RUNNERS.map((r) => (
              <button
                key={r}
                type="button"
                className="runner-pill"
                aria-pressed={runner === r}
                onClick={() => setRunner(r)}
              >
                {r}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="install pack-cmd">
        <span className="pack-cmd-prompt" aria-hidden="true">
          {mode === "prompt" ? ">" : "$"}
        </span>
        <code className="pack-cmd-code" title={activeText}>
          {previewText}
        </code>
        <CopyButton text={activeText} label="Copy" />
      </div>
    </div>
  );
}
