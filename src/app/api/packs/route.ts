import { jsonResponse, serializePack } from "@/lib/agent-api";
import { allPacks, packCount } from "@/lib/packs";

export async function GET() {
  return jsonResponse({
    count: packCount(),
    packs: allPacks().map(serializePack),
  });
}
