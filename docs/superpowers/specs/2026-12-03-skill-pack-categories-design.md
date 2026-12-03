# Skill pack categories — design

Date: 2026-12-03 · Status: approved and built

> Update 2026-12-03: at the user's request, the 8 original Stashcube packs (frontend-craft, ui-motion-polish, 3d-creative-web, clone-and-reverse, web3-and-onchain, engineering-core, video-launch-films, diagrams-isometrics) were removed. Web Design & Build now holds only the SEO and AI search packs. Featured packs: seo, tiktok-video-skills, office-files.

## Why

The landing page should offer skill packs grouped by what you are making, the way iart.ai bundles 19 use-case packs under one motion-graphics hub. A visitor picks a category, then the focused pack for their use case, and copies one line.

## Structure

Category → packs → skills. Three categories, in this order:

### 1. Web Design & Build (8 packs, ordered as a workflow)
1. Frontend and anti-slop (existing)
2. UI motion and polish (existing)
3. 3D, WebGPU and creative coding (existing)
4. Clone and rebuild (existing)
5. Web3 and onchain (existing)
6. Engineering and agent workflow (existing)
7. **SEO** (new): `seo` (AgriciDaniel/claude-seo), `seo-audit` and `programmatic-seo` (coreyhaines31/marketingskills)
8. **AI search and agent-ready** (new): `ai-seo` (coreyhaines31/marketingskills), `geo`, `geo-citability`, `geo-llmstxt` (zubair-trabzada/geo-seo-claude), `seo-agentic` (AgriciDaniel/claude-seo)

SEO and agent-readiness are the after-launch steps of the same workflow, so they sit last in this category as niche packs. No skills are duplicated into other packs.

### 2. Motion Graphics (20 packs)
- iart.ai's 19 packs, exactly: same pack slugs, same skill names and counts (56 skills). Descriptions rewritten in our words. Install line per pack: `npx skills add iart-ai/<pack>`. Credit iart.ai and link each pack's repo and the hub `iart-ai/motion-skills`.
- Plus our existing "Launch films and product video" pack, labelled as a Stashcube pick.

### 3. Documents & Slides (3–4 packs)
- **Office files**: `docx`, `xlsx`, `pptx`, `pdf` from anthropics/skills.
- **Slide decks / doc design**: presentation and theming skills (candidates: `theme-factory`, `canvas-design`, `brand-guidelines` from anthropics/skills; `frontend-slides`). Each repo is checked to exist before it is added.
- Diagrams and isometrics (existing pack, moved here).

## Install box ("our version")
Same `PackInstall` box we use now: CLI tab with the npx / pnpm / bunx switch, plus an Agent Prompt tab. Commands point at the real upstream repos so they work and stay current. Each category also gets one "install the whole category" line. If any pack in a category has no single CLI line, that category falls back to the Agent Prompt.

## Data
- `content/packs.json`: every pack gains `category`.
- New packs list skills inline (`name`, `description`, `install` or a pack-level `install`, `url`) instead of pointing at directory items. Existing packs keep item references, so nothing current breaks.
- Categories are defined in one small ordered list (slug, title, summary).

## Pages
- **Home**: the "Starter packs" section becomes category tabs (Web Design & Build / Motion Graphics / Documents & Slides). Each tab shows its pack cards and the category install line.
- **/packs**: grouped by category with a heading, summary and install line per category. The capsules at the top become category anchors.
- **/packs/[slug]**: unchanged for existing packs. Packs with inline skills render a simple list (name, one-liner, repo link) instead of thumbnail cards. The breadcrumb shows the category.
- **API / MCP / llms / sitemap**: packs carry `category`. Inline skills are serialized as `{ name, description, install, url }`.
- **Covers**: new packs use their category's colour ramp, with a seed taken from the slug so each cover differs.

## Not doing
- Directory items or thumbnails for the 56+ new skills.
- A Stashcube-branded repo or CLI (the user chose upstream commands).
- Separate category pages; `/packs#<category>` anchors are enough for now.

## Approaches considered (for SEO / agent-ready)
- **Niche packs inside Web Design & Build (picked)**: one workflow, focused packs, no duplicates.
- Separate SEO category: too few packs, and it splits a single workflow in two.
- One SEO skill copied into every web pack plus a niche pack: inflates counts and installs the same skill twice.
