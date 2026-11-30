import { getPackBySlug, jsonResponse } from "@/lib/agent-api";
import { allPacks } from "@/lib/packs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const pack = getPackBySlug(slug);
  if (!pack) {
    return jsonResponse(
      {
        error: "Pack not found",
        availablePacks: allPacks().map((p) => p.slug),
      },
      404,
    );
  }
  return jsonResponse(pack);
}
