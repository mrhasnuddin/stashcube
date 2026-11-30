import type { NextConfig } from "next";

// Categories that were combined on 2026-10-11 keep working: the old address lands on the new category with the old split as a filter.
const merged: [string, string, string][] = [
  ["ui-libraries", "ui", "libraries"],
  ["components", "ui", "components"],
  ["illustration", "icons", "illustrations"],
  ["mockups", "galleries", "templates-mockups"],
  ["templates", "galleries", "templates-mockups"],
  ["colors-gradients", "colors-effects", "colors-gradients"],
  ["shaders-effects", "colors-effects", "shaders-effects"],
  ["prompts", "skills", "frontend-ui"],
  ["github", "skills", "registries"],
];

const DISCOVERY_LINK_HEADER = [
  '</llms.txt>; rel="describedby"; type="text/plain"',
  '</llms-full.txt>; rel="describedby"; type="text/plain"',
  '</SKILL.md>; rel="describedby"; type="text/markdown"',
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/mcp/server-card.json>; rel="service-meta"; type="application/json"',
].join(", ");

const nextConfig: NextConfig = {
  async headers() {
    const baseHeaders = [{ key: "Link", value: DISCOVERY_LINK_HEADER }];
    if (process.env.VERCEL_ENV === "preview") {
      baseHeaders.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }
    return [
      {
        source: "/:path*",
        headers: baseHeaders,
      },
    ];
  },
  async redirects() {
    // 2026-10: the gallery and UI-details groups of Inspiration became the Galleries category
    const split = ["galleries", "ui-details"].map((sub) => ({
      source: "/c/inspiration",
      has: [{ type: "query" as const, key: "sub", value: sub }],
      destination: sub === "galleries" ? "/c/galleries" : "/c/galleries?sub=ui-details",
      permanent: true,
    }));
    return [
      { source: "/picks", destination: "/packs", permanent: true },
      ...split,
      ...merged.map(([from, to, sub]) => ({ source: `/c/${from}`, destination: `/c/${to}?sub=${sub}`, permanent: true })),
    ];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
