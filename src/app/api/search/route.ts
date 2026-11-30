import { jsonResponse, searchCatalog } from "@/lib/agent-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const hasInstallParam = searchParams.get("hasInstall");

  return jsonResponse(
    searchCatalog({
      q: searchParams.get("q") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subcategory: searchParams.get("subcategory") ?? undefined,
      tag: searchParams.get("tag") ?? undefined,
      hasInstall: hasInstallParam === "true" || hasInstallParam === "1",
      limit: limitParam ? Number(limitParam) : undefined,
    }),
  );
}
