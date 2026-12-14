"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { PixelSearch } from "./pixel";

// A page can hold two search boxes (top bar and home). They share one "/" listener, which focuses the one you can see.
const fields = new Set<HTMLInputElement>();

function onSlash(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
  const visible = [...fields].find((f) => f.getClientRects().length > 0);
  if (!visible) return;
  e.preventDefault();
  visible.focus();
}

export function SearchBox({ initial = "", placeholder = "Search the stash" }: { initial?: string; placeholder?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    if (!fields.size) window.addEventListener("keydown", onSlash);
    fields.add(field);
    return () => {
      fields.delete(field);
      if (!fields.size) window.removeEventListener("keydown", onSlash);
    };
  }, []);

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = input.current?.value.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
    >
      <PixelSearch />
      <input ref={input} name="q" defaultValue={initial} placeholder={placeholder} aria-label={placeholder} autoComplete="off" />
      <kbd aria-hidden="true">/</kbd>
    </form>
  );
}
