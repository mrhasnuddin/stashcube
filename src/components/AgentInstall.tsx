"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { installOptions, type InstallOption } from "@/lib/install-options";
import { CommandLine } from "./CommandLine";
import { Tabs } from "./Tabs";

/** Option buttons over the one command they choose. */
function OptionPicker({ label, options }: { label: string; options: InstallOption[] }) {
  const [id, setId] = useState(options[0].id);
  const option = options.find((o) => o.id === id) ?? options[0];
  return (
    <div className="agent-install-picker">
      <div className="agent-install-options" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="runner-pill"
            aria-pressed={o.id === option.id}
            onClick={() => setId(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <OptionCommand key={option.id} option={option} />
    </div>
  );
}

function OptionCommand({ option }: { option: InstallOption }) {
  return <CommandLine context={option.context} command={option.command} caption={option.caption} />;
}

function Corners() {
  return (
    <>
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
      <i className="c" aria-hidden="true" />
    </>
  );
}

type Props =
  | { mode: "compact"; siteUrl: string }
  | {
      mode: "full";
      siteUrl: string;
      /** Page content placed around the pickers in each panel. */
      mcpIntro?: ReactNode;
      mcpExtra?: ReactNode;
      skillIntro?: ReactNode;
      skillExtra?: ReactNode;
    };

/** How to add Stashcube to an AI agent. "compact" is the tabbed box on home; "full" shows every way, on /agents. */
export function AgentInstall(props: Props) {
  const { skill, mcp, prompt } = installOptions(props.siteUrl);

  if (props.mode === "compact") {
    return (
      <div className="agent-install">
        <div className="agent-install-box">
          <Corners />
          <Tabs
            label="Ways to add Stashcube to your agent"
            className="agent-install-tabs"
            tabs={[
              { id: "skill", label: "Skill", panel: <OptionPicker label="Skill installer" options={skill} /> },
              { id: "mcp", label: "MCP", panel: <OptionPicker label="MCP app" options={mcp} /> },
              { id: "prompt", label: "Prompt", panel: <OptionCommand option={prompt} /> },
            ]}
          />
        </div>
        <Link href="/agents" className="agent-install-more">
          All setup options →
        </Link>
      </div>
    );
  }

  return (
    <>
      <section aria-labelledby="connect-mcp">
        <h2 id="connect-mcp" className="agent-title">
          Connect over MCP
        </h2>
        <div className="agent-panel">
          <Corners />
          {props.mcpIntro}
          <OptionPicker label="MCP app" options={mcp} />
          {props.mcpExtra}
        </div>
      </section>

      <section aria-labelledby="install-skill">
        <h2 id="install-skill" className="agent-title">
          Install the skill
        </h2>
        <div className="agent-panel">
          <Corners />
          {props.skillIntro}
          <OptionPicker label="Skill installer" options={skill} />
          <h3 className="agent-subtitle">Or paste a prompt</h3>
          <OptionCommand option={prompt} />
          {props.skillExtra}
        </div>
      </section>
    </>
  );
}
