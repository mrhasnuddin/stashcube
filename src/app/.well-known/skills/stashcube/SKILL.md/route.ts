import { renderSkillMd, textResponse } from "@/lib/agent-api";

export async function GET() {
  return textResponse(renderSkillMd(), "text/markdown; charset=utf-8");
}
