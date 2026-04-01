import { NextResponse } from "next/server";
import { streamClaudeResponse } from "@/lib/claude";
import { getOrCreateSession, addMessage, updateFiles } from "@/lib/session-store";
import { checkRateLimit } from "@/lib/rate-limiter";
import type { ChatRequest } from "@/types/api";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const limit = checkRateLimit(`chat:${ip}`);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429 },
    );
  }

  let body: ChatRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { sessionId, transcript } = body;
  if (!sessionId || !transcript || transcript.length > 10000) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Sanitize transcript: strip control characters
  const cleanTranscript = transcript.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  const session = getOrCreateSession(sessionId);

  // Add user message to history
  addMessage(sessionId, {
    role: "user",
    content: cleanTranscript,
    timestamp: Date.now(),
  });

  // Stream response as SSE
  const encoder = new TextEncoder();
  const generatedFiles: Record<string, string> = {};
  const fileBuffers: Record<string, string> = {};

  const stream = new ReadableStream({
    async start(controller) {
      try {
        let fullResponse = "";

        for await (const event of streamClaudeResponse(
          cleanTranscript,
          session.messages,
          session.files,
        )) {
          // Track generated files
          if (event.type === "file_start") {
            fileBuffers[event.filePath] = "";
          } else if (event.type === "code_delta" && event.filePath in fileBuffers) {
            fileBuffers[event.filePath] += event.content;
          } else if (event.type === "file_end" && event.filePath in fileBuffers) {
            generatedFiles[event.filePath] = fileBuffers[event.filePath]!;
          } else if (event.type === "preamble") {
            fullResponse += event.text;
          }

          // Send SSE event
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        }

        // Save assistant response and files to session
        addMessage(sessionId, {
          role: "assistant",
          content: fullResponse,
          timestamp: Date.now(),
        });

        if (Object.keys(generatedFiles).length > 0) {
          updateFiles(sessionId, generatedFiles);
        }
      } catch (error) {
        const errorEvent = `data: ${JSON.stringify({
          type: "error",
          message: error instanceof Error ? error.message : "Stream error",
        })}\n\n`;
        controller.enqueue(encoder.encode(errorEvent));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
