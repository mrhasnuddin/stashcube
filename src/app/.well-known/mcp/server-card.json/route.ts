import { jsonResponse, renderMcpServerCard } from "@/lib/agent-api";

export async function GET() {
  return jsonResponse(renderMcpServerCard());
}
