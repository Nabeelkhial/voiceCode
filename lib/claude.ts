import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, buildContextPrompt } from "./prompts";
import { CodeResponseParser } from "./parse-code-response";
import type { ChatSSEEvent } from "@/types/api";
import type { SessionMessage } from "@/types/session";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";

export async function* streamClaudeResponse(
  transcript: string,
  history: SessionMessage[],
  existingFiles: Record<string, string>,
): AsyncGenerator<ChatSSEEvent> {
  const contextPrompt = buildContextPrompt(existingFiles);
  const systemPrompt = SYSTEM_PROMPT + contextPrompt;

  // Build messages from history + current transcript
  const messages: Array<{ role: "user" | "assistant"; content: string }> = [];

  // Include last 20 messages for context (avoid token overflow)
  const recentHistory = history.slice(-20);
  for (const msg of recentHistory) {
    messages.push({ role: msg.role, content: msg.content });
  }

  // Add current transcript
  messages.push({ role: "user", content: transcript });

  const parser = new CodeResponseParser();

  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 8192,
      system: systemPrompt,
      messages,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        const chunk = event.delta.text;
        const events = parser.processChunk(chunk);
        for (const evt of events) {
          yield evt;
        }
      }
    }

    // Finalize
    const finalEvents = parser.finish();
    for (const evt of finalEvents) {
      yield evt;
    }
  } catch (error) {
    yield {
      type: "error",
      message: error instanceof Error ? error.message : "Claude API error",
    };
  }
}
