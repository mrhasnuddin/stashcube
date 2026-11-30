import { jsonResponse, renderAgentSkillsIndex } from "@/lib/agent-api";

export async function GET() {
  return jsonResponse(renderAgentSkillsIndex());
}
