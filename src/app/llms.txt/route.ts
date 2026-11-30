import { renderLlmsTxt, textResponse } from "@/lib/agent-api";

export async function GET() {
  return textResponse(renderLlmsTxt(), "text/plain; charset=utf-8");
}
