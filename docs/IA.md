# Stashcube: Information Architecture

A public, curated library of links (UI libraries, 3D tools, icons, fonts, inspiration, AI skills) browsed as galleries grouped by category, plus starter packs (agent skills grouped by job). As built, December 2026.

## Principles
- Every link is an **item**. Categories are **galleries** of items. Tags and sub-categories narrow a gallery.
- Public site. Content is plain files in the repo (git is the CMS). No database.
- Structure borrowed from ArtCraft (grouped menus, breadcrumb, badges), Theme Toggles (tile grid with hairline container lines) and cult ui (item page anatomy). Theme and branding are not borrowed.

## Sitemap
```
/                      Home: five sections (see "Home page")
/packs                 Starter packs, one tab per group (see "Starter packs")
/packs/[slug]          One pack: install commands or an agent prompt, then a card for every skill in it
/c/[category]          Category gallery, with sub-category and tag filters (?sub=...&tag=...)
/item/[slug]           Item page: preview, description, install steps, tags, visit and copy link, related, previous and next
/new                   Latest additions
/search                Live client-side search (?q=...), also reached from the search boxes or the / key
/agents                Connect your agent: MCP, skill, prompt and the list of endpoints
/changelog             What changed, newest first (content/changelog.json)
/about                 What this is and how links are kept
/sitemap.xml, /robots.txt
```
For agents (files and JSON, listed on `/agents`):
```
/mcp                                      MCP endpoint
/SKILL.md, /llms.txt, /llms-full.txt      The skill file and plain text versions of the library
/api/search, /api/inspo, /api/facets      Search, website references, filter names
/api/packs, /api/packs/[slug]             Starter packs
/.well-known/mcp/server-card.json, /.well-known/skills/index.json, /.well-known/skills/stashcube/SKILL.md,
/.well-known/agent-skills/index.json, /.well-known/api-catalog
```
Every page is prerendered at build time (one page per category, pack and item). Old addresses redirect in `next.config.ts`: `/picks` goes to `/packs`, and the categories that were combined go to their new category.

Not built, from the earlier plan: `/tags/[tag]`, `/collections`, sub-category routes (they are filters instead), a command palette.

## Home page
`src/app/page.tsx`. Five `<section>` elements, one `h1`, an `h2` on every section after the hero, `h3` on cards. The target is under three screens at 1440x900.
1. **Hero:** link count, `h1`, one sentence, the install box (`AgentInstall`), then "Get a starter pack" and "Browse categories". Phones also get a search box here, because the one in the top bar is inside the menu.
2. **Two ways to start:** a door to starter packs and a door to the library.
3. **Top starter packs:** the packs marked `featured` in `content/packs.json` (three of them).
4. **Browse categories** (`#browse-categories`): one compact tile per category.
5. **Latest additions and Common questions:** the four newest links, then four questions (the same list feeds the FAQ data for search engines).

## Navigation
- **Top bar** (`TopNav`): logo, then Skills (menu: Starter packs, Agent Skills), Library (menu: every category by group, with a NEW mark where something was added in the last 4 days), Connect (`/agents`), and a search box. Open menus line up with the logo.
- **Phones and tablets:** one Menu button opens the search box, four main links and every category.
- **Breadcrumb** (`PageHeader`) at the top of every page except home.
- **Footer:** Starter packs, Website Inspiration, Connect your agent, Latest additions, Changelog, About, SKILL.md, llms.txt.
- **Skip link:** "Skip to content" is the first thing the Tab key reaches on every page.
- Categories with no links are hidden. One name per place everywhere: "Starter packs", "Agent Skills", "Latest additions", "Connect".

| Group | Categories |
|---|---|
| Build | UI Components (Animated libraries, Dashboards and charts, AI and agent UI, Buttons and controls, Loaders, Text effects, Transitions and micro-interactions, Frameworks and kits, Specialty); Icons and Illustrations (Icon sets, Animated icons, Illustrations and shapes, Specialty); Fonts (Font libraries, Typefaces and type tools); Backend (Databases and hosting, APIs) |
| Create | Website Inspiration (individual sites by industry: Web3 and Crypto, SaaS and AI, 3D and Immersive, Architecture, Corporate and Industrial, Studios and Agencies, Film and Entertainment, Portfolios); 3D Tools (Web 3D, AI 3D and CAD); Colors and Effects (Gradients and palettes, Shader libraries, Editors and generators, ASCII, dither and retro); Motion (Libraries & Code, Motion Skills, AI Motion, Demos & Tools, UI Motion) |
| Brand | Logos; Galleries (collections of sites: Website galleries, Landing page galleries, UI details, Templates and mockups, Brand and agencies, Moodboards and posters) |
| AI | Agent Skills (Frontend & UI, Motion & Video, Logo & Brand, Backend & Systems, Clone & Rebuild, Web3 & Crypto, Registries & Hubs); MCP and Agents (MCP servers, Agent tools and apps) |
| Learn | Learning (Guides and references, Claude Code and agents); Tools and Utilities (AI creative tools, Developer tools, Productivity and career, Audio, Directories) |

The source of truth is `content/taxonomy.json`.

## Starter packs
Packs live in `content/packs.json` and are read by `src/lib/packs.ts`. Three groups: Web Design & Build, Motion Graphics, Documents & Slides.
- **`/packs`** (`PackBrowser`): real tabs, All plus one per group, with arrow keys, Home and End. All shows the first three packs of each group and a "Show all" button. A group tab shows the group's description, one install block for the whole group, and every pack.
- **Order:** packs with `featured: true` come first in their group.
- **Links:** the open tab is kept in the address (`/packs#motion-graphics`). A pack slug works too (`/packs#ad-video-skills`): it opens the right group and scrolls to the pack. Every pack link is in the HTML whichever tab is open.
- **`/packs/[slug]`:** title and summary in the page header, links to the other packs in the group, the install block, then one card per skill. A skill with an item page opens it. One without opens its own site in a new tab, and the card says so. For skills written into the pack, the skill's name must match the item's slug to be linked.
- **`keywords`:** optional phrases on a pack, such as "landing page". `matchPacks` in `src/lib/agent-api.ts` uses them to recommend the pack to agents. Pages never show them.

## Install commands
One look everywhere, so a command is always shown in full, says where to type it, and has its own Copy button.
- One command per line in the data. Never join commands with `&&`: it fails in Windows PowerShell 5.1.
- Wording and grouping are in `src/lib/install-commands.ts` (items, packs, cards) and `src/lib/install-options.ts` (how to add Stashcube itself).
- Components are listed in `docs/DESIGN.md` under "Install block".

## Item data (`content/items/<slug>.json`)
| Field | Notes |
|---|---|
| `slug`, `title`, `url` | Slug is the URL; do not rename it after publishing |
| `description` | One plain sentence, written by hand (see `scripts/descriptions.mjs`) |
| `category`, `subcategory?` | The main placement: it sets the item page, breadcrumb and sitemap entry |
| `also?` | Extra placements, `[{ category, subcategory? }]`. A link is listed in every category and group it has, so Its Hover is in Icons and in MCP and Agents. Tiles show the main category as an outlined badge where a link is an extra |
| `tags[]` | Lowercase, short |
| `thumbnail` | `/thumbs/<slug>.webp` (800x500), or `null` for the pixel placeholder |
| `pricing?`, `status?`, `pick?`, `notes?` | `status`: `favorite`, `to-review`, `coming-soon` (shows a COMING SOON mark), `archived` (hidden). `pick` is left over from the old go-to stack page: no page reads it now |
| `addedAt`, `source`, `order` | `addedAt` is a date for the first import and a full ISO timestamp for links added later. Only links with a timestamp get the NEW mark, for 4 days after they are added (decided in the browser by `NewBadge`) |
| `install?` | Install command lines (skills, plugins), one command per line, each shown with its own copy button in the list view and on the item page |
| `installMode?`, `installLabels?`, `installNote?` | `installMode: "either"` means the lines are choices; without it they are steps to run in order. `installLabels` gives a heading per line when the line does not say enough. `installNote` is extra help under the block |

## Content workflow
- First import: `scripts/seed-links.mjs` (from the two Notion pages, deduplicated) through `scripts/import-links.mjs`, then `scripts/browser-fill.mjs` for sites that block plain requests. `scripts/apply-descriptions.mjs` writes the hand-written one-liners.
- Day to day: the project skill `.claude/skills/add-link` runs `node scripts/add-link.mjs <url> --category=... --tags=...`, which reads the page, saves a thumbnail (social image, or a Chrome screenshot) and writes the item.
- Deploy: build with `npm run build`; hosted on Vercel.
