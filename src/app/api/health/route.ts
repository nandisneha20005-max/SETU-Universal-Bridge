import { NextResponse } from "next/server";
import { getGeminiServerStatus } from "@/lib/ai/geminiClient";

export async function GET() {
  const status = getGeminiServerStatus();

  return NextResponse.json({
    ok: true,
    service: "SETU Universal Bridge",
    mode: status.demoMode ? "demo" : "live",
    liveInferenceEnabled: status.liveInferenceEnabled,
  });
}
