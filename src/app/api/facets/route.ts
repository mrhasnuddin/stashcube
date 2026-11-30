import { getFacets, jsonResponse } from "@/lib/agent-api";

export async function GET() {
  return jsonResponse(getFacets());
}
