import { renderApiCatalog } from "@/lib/agent-api";

export async function GET() {
  return Response.json(renderApiCatalog(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Type": "application/linkset+json; charset=utf-8",
    },
  });
}
