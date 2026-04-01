"use client";

import { useState, useCallback, useRef } from "react";
import type { ChatSSEEvent } from "@/types/api";

interface UseClaudeStreamReturn {
  sendTranscript: (
    sessionId: string,
    transcript: string,
  ) => Promise<void>;
  isGenerating: boolean;
  currentFile: string | null;
  preamble: string;
  terminalLogs: string[];
  onFileEvent: React.MutableRefObject<
    ((event: ChatSSEEvent) => void) | null
  >;
}

export function useClaudeStream(): UseClaudeStreamReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [preamble, setPreamble] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const onFileEvent = useRef<((event: ChatSSEEvent) => void) | null>(null);

  const addLog = useCallback((msg: string) => {
    setTerminalLogs((prev) => [...prev, `[VoiceCode] ${msg}`]);
  }, []);

  const sendTranscript = useCallback(
    async (sessionId: string, transcript: string) => {
      setIsGenerating(true);
      setPreamble("");
      addLog(`Processing: "${transcript.slice(0, 60)}..."`);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, transcript }),
        });

        if (!response.ok) {
          throw new Error(`Chat API error: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Parse SSE events from buffer
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6);
            if (!jsonStr) continue;

            try {
              const event: ChatSSEEvent = JSON.parse(jsonStr);

              switch (event.type) {
                case "preamble":
                  setPreamble(event.text);
                  addLog(event.text);
                  break;
                case "file_start":
                  setCurrentFile(event.filePath);
                  addLog(`Creating: ${event.filePath}`);
                  break;
                case "file_end":
                  addLog(`Completed: ${event.filePath}`);
                  break;
                case "done":
                  addLog(`Done - ${event.fileCount} file(s) generated`);
                  break;
                case "error":
                  addLog(`Error: ${event.message}`);
                  break;
              }

              // Forward to parent for file system updates
              onFileEvent.current?.(event);
            } catch {
              // Skip malformed events
            }
          }
        }
      } catch (error) {
        addLog(
          `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      } finally {
        setIsGenerating(false);
        setCurrentFile(null);
      }
    },
    [addLog],
  );

  return {
    sendTranscript,
    isGenerating,
    currentFile,
    preamble,
    terminalLogs,
    onFileEvent,
  };
}
