import { renderLlmsFullTxt, textResponse } from "@/lib/agent-api";

export async function GET() {
  return textResponse(renderLlmsFullTxt(), "text/plain; charset=utf-8");
}
