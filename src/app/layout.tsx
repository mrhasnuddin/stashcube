import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Martian_Mono } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { SubpageShader } from "@/components/SubpageShader";
import { TopNav } from "@/components/TopNav";
import { STUDIO_URL } from "@/components/DeanStudioLink";
import { groupsWithCategories, itemsInCategory, totalCount } from "@/lib/content";
import { packCount } from "@/lib/packs";
import { IS_PREVIEW, OG_LANDSCAPE, OG_SQUARE, SITE_NAME, SITE_URL, STUDIO_NAME } from "@/lib/site";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--nf-heading", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--nf-body", display: "swap" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--nf-mono", display: "swap" });

// Defaults for every page. Pages override title, description, canonical and the share tags through pageMeta() in src/lib/site.ts.
const title = `${SITE_NAME}: tools, AI skills & inspo for AI-native builders`;
const description = `Curated directory of ${totalCount()} frontend tools, AI agent skills, starter packs, and website references for AI-native builders, with an open MCP server by ${STUDIO_NAME}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s · ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  keywords: [
    "AI agent skills",
    "Claude Code skills",
    "Cursor skills",
    "MCP server",
    "frontend starter packs",
    "shader libraries",
    "design tools",
    "UI libraries",
    "3D tools",
    "web design inspiration",
    "AI-native designers",
  ],
  authors: [{ name: STUDIO_NAME, url: STUDIO_URL }],
  creator: STUDIO_NAME,
  alternates: {
    canonical: "/",
    types: {
      "text/plain": "/llms.txt",
      "text/markdown": "/SKILL.md",
    },
  },
  robots: IS_PREVIEW
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: "/", title, description, images: [OG_LANDSCAPE, OG_SQUARE] },
  twitter: { card: "summary_large_image", title, description, images: [OG_LANDSCAPE] },
};

// Matches the page background (--color-background) so the browser chrome does not flash light.
export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const groups = groupsWithCategories().map((g) => ({
    slug: g.slug,
    name: g.name,
    categories: g.categories.map((c) => ({ slug: c.slug, name: c.name, count: c.count, newSince: c.newSince })),
  }));
  const packTotal = packCount();
  const skillTotal = itemsInCategory("skills").length;
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <div className="shell">
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <TopNav groups={groups} packCount={packTotal} skillCount={skillTotal} />
          <main id="main" className="page-main" tabIndex={-1}>
            <SubpageShader />
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
