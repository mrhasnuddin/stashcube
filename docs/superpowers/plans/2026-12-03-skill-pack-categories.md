# Skill Pack Categories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Group starter packs into three categories (Web Design & Build, Motion Graphics, Documents & Slides), add iart.ai's 19 motion packs plus new SEO, AI-search, Office and Slides packs, and show categories on home and /packs.

**Architecture:** `content/packs.json` stays the single source. Packs gain `category`. New packs list skills inline with pack-level `install` lines instead of item refs. `src/lib/packs.ts` validates at module load (the build fails on bad data) and exposes `packCategories()`.

**Tech Stack:** Next.js App Router (this repo's version), TypeScript, plain CSS in `src/styles/components.css`.

**Spec:** `docs/superpowers/specs/2026-12-03-skill-pack-categories-design.md`

## Global Constraints
- Category slugs and order: `web-design-build` "Web Design & Build", `motion-graphics` "Motion Graphics", `documents-slides` "Documents & Slides".
- iart packs: slug = iart repo name; skill names exactly as in the repo's SKILL.md folders (verified 2026-12-03); install `npx skills add iart-ai/<slug>`; credit `iart.ai` and link `https://github.com/iart-ai/<slug>`.
- Install box = existing `PackInstall` (CLI with npx/pnpm/bunx + Agent Prompt). Multi-skill installs use repeated `--skill` flags.
- No new dependencies. No directory items for inline skills.

## Review Focus
- A pack whose `category` is missing or misspelled: build must fail with the pack slug in the message.
- A pack with neither item skills nor inline skills, or inline skills without `install`: build must fail.
- A category in which one pack has no CLI line: the category install falls back to the Agent Prompt and does not show a broken CLI.
- Pack detail page for an inline pack: no `/item/<name>` links (those pages don't exist). Skills link to the repo.
- Hidden home tabs must not mount canvases that throw because they have zero size (the canvas already falls back to 360x225).

---

### Task 1: Data model and content
**Files:** Modify `src/lib/packs.ts`, `content/packs.json`, `src/lib/pack-themes.ts`

**Interfaces (produces):**
- `type InlineSkill = { name: string; description: string; url: string }`
- `PackDef` adds `category: CategorySlug; install?: string[]; repo?: string; credit?: { name: string; url: string }`. `skills` becomes `(string | InlineSkill)[]`; strings are item slugs.
- `PackView` adds `category: CategorySlug; inlineSkills: InlineSkill[]; skillCount: number; repo: string | null; credit: {name,url} | null`.
- `type CategoryView = { slug; title; summary; packs: PackView[]; skillCount: number; cliCommand: string | null; agentPrompt: string }`
- `packCategories(): CategoryView[]`, `getCategoryForPack(slug): CategoryView | undefined`
- `packThemeFor(slug: string, category?: string): PackTheme`: explicit theme wins; otherwise pick a ramp from the category's palette by slug hash, with the seed taken from the hash.

- [ ] Add `category` to the 8 existing packs (diagrams-isometrics → documents-slides, video-launch-films → motion-graphics, the rest → web-design-build). Add the new packs: `seo`, `ai-search-agent-ready` (web), the 19 iart packs (motion), `office-files`, `slides-visual-docs` (docs). Order within the file = display order.
- [ ] `packs.ts`: throw on unknown category, zero skills, or inline skills without `install`. An inline pack's `cliCommand` is `install.join(" && ")`. Its agent prompt lists the install lines plus a "name: description" line per skill.
- [ ] Verify: `rtk tsc` and `rtk next build` pass. Temporarily misspelling one category makes the build fail with that slug.

### Task 2: Agent surfaces
**Files:** Modify `src/lib/agent-api.ts`
- [ ] `serializePack` adds `category`, `skillCount`, `inlineSkills`. `llms.txt` / `llms-full.txt` counts use `skillCount` and list inline skill names. `matchPacks` scores inline skill names and descriptions too.
- [ ] Verify: `GET /api/packs/tiktok-video-skills` returns 4 inline skills and `cliCommand` `npx skills add iart-ai/tiktok-video-skills`.

### Task 3: Pages
**Files:** Modify `src/components/PackCard.tsx`, `src/components/PackCoverCanvas.tsx`, `src/app/packs/page.tsx`, `src/app/packs/[slug]/page.tsx`, `src/app/page.tsx`, `src/styles/components.css`. Create `src/components/PackCategoryTabs.tsx`.
- [ ] Use `skillCount` everywhere counts are shown. `PackCoverCanvas` takes `category`.
- [ ] `/packs`: one section per category (`id={category.slug}`): heading, summary, `PackInstall` for the category, pack grid. Capsules link to `#<category>`.
- [ ] `/packs/[slug]`: breadcrumb Starter packs › Category › Pack. The switcher shows only the same category's packs. Inline skills render as a list (name, description, repo link) plus a credit line.
- [ ] Home: `PackCategoryTabs` (client) gets tab labels and server-rendered panels as children. It shows one panel (others `hidden`), with up to 6 cards and "See all N packs →" linking to `/packs#<slug>`.
- [ ] Verify in the browser preview: tabs switch, motion tab shows iart packs, an iart pack page lists 4 skills with repo links, no console errors.
