import { jsonResponse, renderWellKnownSkillsIndex } from "@/lib/agent-api";

export async function GET() {
  return jsonResponse(renderWellKnownSkillsIndex());
}
