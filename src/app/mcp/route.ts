import fs from "node:fs";
import path from "node:path";
import {
  absUrl,
  getFacets,
  getPackBySlug,
  recommendSetup,
  searchCatalog,
  searchInspo,
  serializeItem,
  serializePack,
} from "@/lib/agent-api";
import { getItem } from "@/lib/content";
import { allPacks } from "@/lib/packs";

const MCP_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const THUMBS_ROOT = path.resolve(process.cwd(), "public", "thumbs");

const TOOLS = [
  {
    name: "stashcube_list_facets",
    description:
      "List exact Stashcube categories, inspiration industries, visual facets (theme, aesthetic, layout, motion), and starter pack slugs.",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "stashcube_recommend_setup",
    description:
      "Given a project goal, recommend the best Stashcube Starter Pack (with core skills and related alternatives so the agent can choose what fits), matching visual inspirations, and companion libraries.",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      required: ["goal"],
      properties: {
        goal: { type: "string", description: "What the user is building or trying to achieve." },
        industry: { type: "string", description: "Optional inspiration industry slug (e.g. saas-ai, web3-crypto)." },
        theme: { type: "string", enum: ["dark", "light", "mixed"] },
      },
    },
  },
  {
    name: "stashcube_search_inspo",
    description:
      "Search Stashcube website references by keywords, industry, visual filters, or similarity to another site slug.",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string" },
        industry: { type: "string" },
        tag: { type: "string" },
        theme: { type: "string", enum: ["dark", "light", "mixed"] },
        aesthetic: { type: "string" },
        layout: { type: "string" },
        motion: { type: "string" },
        includeGalleries: { type: "boolean" },
        similarTo: { type: "string", description: "Slug of a reference site to find visually similar websites." },
        limit: { type: "number" },
      },
    },
  },
  {
    name: "stashcube_get_image",
    description:
      "Return .webp homepage screenshots and metadata for 1 to 5 Stashcube item slugs so you can inspect them directly.",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      required: ["slugs"],
      properties: {
        slugs: {
          type: "array",
          items: { type: "string" },
          description: "1 to 5 Stashcube item slugs.",
        },
      },
    },
  },
  {
    name: "stashcube_get_pack",
    description:
      "Get install commands, agent prompt, core skills, alternatives, companion tools and site references for a pack (or pass 'all' to list every pack).",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: { type: "string", description: "Starter pack slug (or 'all' to list every pack)." },
      },
    },
  },
  {
    name: "stashcube_search_stash",
    description:
      "Search UI libraries, 3D tools, shaders, icons, fonts, motion frameworks and AI skills in Stashcube.",
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string" },
        category: { type: "string" },
        subcategory: { type: "string" },
        tag: { type: "string" },
        hasInstall: { type: "boolean" },
        limit: { type: "number" },
      },
    },
  },
];

type JsonRpcId = string | number | null;
type JsonRpcReq = {
  jsonrpc?: string;
  id?: JsonRpcId;
  method?: string;
  params?: Record<string, unknown>;
};

function rpcResult(id: JsonRpcId, result: unknown) {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id: JsonRpcId, code: number, message: string) {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function asString(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function asNumber(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function asBoolean(v: unknown): boolean | undefined {
  return typeof v === "boolean" ? v : undefined;
}

async function loadThumbnailBase64(thumbnailPath: string, requestOrigin: string): Promise<string | null> {
  if (!thumbnailPath.startsWith("/thumbs/")) return null;

  const fileName = path.basename(thumbnailPath);
  const resolved = path.resolve(THUMBS_ROOT, fileName);
  if (resolved.startsWith(`${THUMBS_ROOT}${path.sep}`) && fs.existsSync(resolved)) {
    return fs.readFileSync(resolved).toString("base64");
  }

  try {
    const res = await fetch(new URL(thumbnailPath, requestOrigin));
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.toString("base64");
  } catch {
    return null;
  }
}

async function callTool(name: string, args: Record<string, unknown>, requestOrigin: string) {
  switch (name) {
    case "stashcube_list_facets":
      return { content: [{ type: "text", text: JSON.stringify(getFacets(), null, 2) }] };

    case "stashcube_recommend_setup": {
      const goal = asString(args.goal);
      if (!goal) {
        return {
          isError: true,
          content: [{ type: "text", text: "Missing required argument: goal" }],
        };
      }
      const data = recommendSetup({
        goal,
        industry: asString(args.industry),
        theme: asString(args.theme),
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    case "stashcube_search_inspo": {
      const data = searchInspo({
        q: asString(args.q),
        industry: asString(args.industry),
        tag: asString(args.tag),
        theme: asString(args.theme),
        aesthetic: asString(args.aesthetic),
        layout: asString(args.layout),
        motion: asString(args.motion),
        includeGalleries: asBoolean(args.includeGalleries),
        similarTo: asString(args.similarTo),
        limit: asNumber(args.limit),
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    case "stashcube_get_image": {
      const rawSlugs = Array.isArray(args.slugs) ? args.slugs : [];
      const slugs = rawSlugs
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .slice(0, 5);

      if (!slugs.length) {
        return {
          isError: true,
          content: [{ type: "text", text: "Provide 1 to 5 valid item slugs in `slugs`." }],
        };
      }

      const content: Array<
        { type: "text"; text: string } | { type: "image"; data: string; mimeType: string }
      > = [];

      for (const slug of slugs) {
        const item = getItem(slug);
        if (!item) {
          content.push({ type: "text", text: JSON.stringify({ slug, error: "Item not found" }) });
          continue;
        }
        content.push({ type: "text", text: JSON.stringify(serializeItem(item)) });

        if (item.thumbnail) {
          const base64 = await loadThumbnailBase64(item.thumbnail, requestOrigin);
          if (base64) {
            content.push({ type: "image", data: base64, mimeType: "image/webp" });
          }
        }
      }

      return { content };
    }

    case "stashcube_get_pack": {
      const slug = asString(args.slug);
      if (!slug || slug === "all") {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ packs: allPacks().map(serializePack) }, null, 2),
            },
          ],
        };
      }
      const pack = getPackBySlug(slug);
      if (!pack) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify({
                error: `Pack "${slug}" not found`,
                availablePacks: allPacks().map((p) => p.slug),
              }),
            },
          ],
        };
      }
      return { content: [{ type: "text", text: JSON.stringify(pack, null, 2) }] };
    }

    case "stashcube_search_stash": {
      const data = searchCatalog({
        q: asString(args.q),
        category: asString(args.category),
        subcategory: asString(args.subcategory),
        tag: asString(args.tag),
        hasInstall: asBoolean(args.hasInstall),
        limit: asNumber(args.limit),
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    default:
      return null;
  }
}

async function handleRpcMessage(msg: JsonRpcReq, requestOrigin: string) {
  const id = msg.id ?? null;
  const method = msg.method ?? "";
  const params = (msg.params && typeof msg.params === "object" ? msg.params : {}) as Record<
    string,
    unknown
  >;

  if (method.startsWith("notifications/") && msg.id === undefined) {
    return null;
  }

  switch (method) {
    case "initialize": {
      const protocolVersion = asString(params.protocolVersion) ?? "2025-03-26";
      return rpcResult(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "stashcube", version: "1.0.0" },
        instructions:
          "Stashcube stores website references with .webp screenshots, UI/3D/motion libraries, and starter skill packs. Call stashcube_list_facets or stashcube_recommend_setup first, and call stashcube_get_image on top website picks before writing design code.",
      });
    }
    case "ping":
      return rpcResult(id, {});
    case "tools/list":
      return rpcResult(id, { tools: TOOLS });
    case "tools/call": {
      const toolName = asString(params.name);
      const args = (
        params.arguments && typeof params.arguments === "object" ? params.arguments : {}
      ) as Record<string, unknown>;
      if (!toolName) return rpcError(id, -32602, "Missing tool name");
      const result = await callTool(toolName, args, requestOrigin);
      if (!result) return rpcError(id, -32601, `Unknown tool: ${toolName}`);
      return rpcResult(id, result);
    }
    default:
      if (msg.id === undefined) return null;
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: MCP_HEADERS });
}

export async function DELETE() {
  return new Response(null, { status: 204, headers: MCP_HEADERS });
}

export async function GET(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("text/event-stream") && !accept.includes("text/html")) {
    return new Response(null, {
      status: 405,
      headers: { ...MCP_HEADERS, Allow: "POST, DELETE, OPTIONS" },
    });
  }
  return Response.json(
    {
      name: "stashcube",
      version: "1.0.0",
      transport: "streamable-http",
      endpoint: absUrl("/mcp"),
      docs: absUrl("/agents"),
      tools: TOOLS.map((t) => t.name),
    },
    { headers: MCP_HEADERS },
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(rpcError(null, -32700, "Parse error"), {
      status: 400,
      headers: MCP_HEADERS,
    });
  }

  const requestOrigin = new URL(request.url).origin;

  if (Array.isArray(body)) {
    const replies = (
      await Promise.all(body.map((item) => handleRpcMessage((item ?? {}) as JsonRpcReq, requestOrigin)))
    ).filter((r): r is NonNullable<typeof r> => r !== null);
    if (!replies.length) {
      return new Response(null, { status: 202, headers: MCP_HEADERS });
    }
    return Response.json(replies, { headers: MCP_HEADERS });
  }

  if (!body || typeof body !== "object") {
    return Response.json(rpcError(null, -32600, "Invalid Request"), {
      status: 400,
      headers: MCP_HEADERS,
    });
  }

  const reply = await handleRpcMessage(body as JsonRpcReq, requestOrigin);
  if (!reply) {
    return new Response(null, { status: 202, headers: MCP_HEADERS });
  }
  return Response.json(reply, { headers: MCP_HEADERS });
}
