import { jsonResponse, searchInspo } from "@/lib/agent-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const includeGalleriesParam = searchParams.get("includeGalleries");

  return jsonResponse(
    searchInspo({
      q: searchParams.get("q") ?? undefined,
      industry: searchParams.get("industry") ?? undefined,
      tag: searchParams.get("tag") ?? undefined,
      theme: searchParams.get("theme") ?? undefined,
      aesthetic: searchParams.get("aesthetic") ?? undefined,
      layout: searchParams.get("layout") ?? undefined,
      motion: searchParams.get("motion") ?? undefined,
      includeGalleries: includeGalleriesParam === "true" || includeGalleriesParam === "1",
      similarTo: searchParams.get("similarTo") ?? undefined,
      limit: limitParam ? Number(limitParam) : undefined,
    }),
  );
}
