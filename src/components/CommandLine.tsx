"use client";

import { useEffect, useId, useRef, useState } from "react";
import { copyText } from "@/lib/copy-text";
import { CONTEXT_LABEL, type CommandContext } from "@/lib/install-commands";

const COPIED_MS = 2000;

// Captions mark file names and code with backticks.
const withCode = (text: string) => text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

// A web address, file path or owner/repo name breaks after a slash or a dot, never in the middle of a word.
// In a terminal command, a web address or file path is also one block: it first moves to the next line and only then breaks.
// The break points are hidden from screen readers, which would otherwise read a space inside the address.
const withSoftBreaks = (text: string, key: number, terminal: boolean) =>
  text.split(/(\S*\/\S*)/).map((piece, j) =>
    j % 2 ? (
      <span key={`${key}-${j}`} className={terminal && /:\/\/|^[./~]/.test(piece) ? "cmd-path" : undefined}>
        {piece.split(/(?<=\w[/.])(?=\w)/).flatMap((bit, k) => (k ? [<wbr key={k} aria-hidden="true" />, bit] : [bit]))}
      </span>
    ) : (
      piece
    ),
  );

// A flag such as --skill stays on one line, so a narrow screen never shows a lone "--".
const withWholeFlags = (command: string, terminal: boolean) =>
  command.split(/(?<=\s)(--\w[\w-]*)/).flatMap((part, i) =>
    i % 2
      ? [
          <span key={i} className="cmd-flag">
            {part}
          </span>,
        ]
      : withSoftBreaks(part, i, terminal),
  );

/**
 * One command with its own copy button. The command wraps and is always shown in full. Two commands are two of these.
 * Pass `key={command}` when the command can change, so "Copied" never carries over to the next one.
 */
export function CommandLine({
  context,
  command,
  caption,
  copyLabel = "Copy",
  showContext = true,
}: {
  context: CommandContext;
  command: string;
  caption?: string;
  copyLabel?: string;
  /** Off only when a heading right above already says where to type it. */
  showContext?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [announce, setAnnounce] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeId = useId();

  const stopTimer = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  useEffect(() => stopTimer, []);

  const copy = async () => {
    const ok = await copyText(command);
    setCopied(ok);
    setAnnounce(ok ? "Copied" : "Could not copy");
    stopTimer();
    timer.current = setTimeout(() => {
      setCopied(false);
      setAnnounce("");
    }, COPIED_MS);
  };

  const hasPrompt = context === "terminal" || context === "powershell";
  // A prompt of many lines scrolls up and down in its box, so the keyboard must be able to reach it.
  const long = command.includes("\n");

  return (
    <div className="cmd" data-context={context}>
      {showContext ? <span className="cmd-context">{CONTEXT_LABEL[context]}</span> : null}
      <div className="cmd-row">
        {hasPrompt ? (
          <span className="cmd-prompt" aria-hidden="true">
            $
          </span>
        ) : null}
        <code
          id={codeId}
          className="cmd-code"
          {...(long ? { "data-long": "", tabIndex: 0, role: "group", "aria-label": `${CONTEXT_LABEL[context]} text` } : {})}
        >
          {withWholeFlags(command, hasPrompt)}
        </code>
        <button type="button" className="btn s cmd-copy" aria-describedby={long ? undefined : codeId} onClick={copy}>
          <span className="t">{copied ? "Copied" : copyLabel}</span>
        </button>
        <span className="sr" aria-live="polite">
          {announce}
        </span>
      </div>
      {caption ? <p className="cmd-caption">{withCode(caption)}</p> : null}
    </div>
  );
}
