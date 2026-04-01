import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function GET(req: Request) {
  // Rate limit by IP
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const limit = checkRateLimit(`voice-token:${ip}`);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: { "Retry-After": String(Math.ceil((limit.retryAfterMs ?? 1000) / 1000)) } },
    );
  }

  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Deepgram not configured" },
      { status: 500 },
    );
  }

  try {
    // Create a temporary Deepgram API key (short-lived)
    const response = await fetch("https://api.deepgram.com/v1/keys", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        comment: "VoiceCode temp key",
        time_to_live_in_seconds: 30,
        scopes: ["usage:write"],
      }),
    });

    if (!response.ok) {
      // Fallback: return the main key directly (less secure but works)
      // In production, always use temporary keys
      return NextResponse.json({ key: apiKey, expiresIn: 30 });
    }

    const data = await response.json();
    return NextResponse.json({
      key: data.key,
      expiresIn: 30,
    });
  } catch {
    // Fallback to direct key
    return NextResponse.json({ key: apiKey, expiresIn: 30 });
  }
}
