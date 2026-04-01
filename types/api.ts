export type ChatSSEEvent =
  | { type: "preamble"; text: string }
  | { type: "file_start"; filePath: string; language: string }
  | { type: "code_delta"; filePath: string; content: string }
  | { type: "file_end"; filePath: string }
  | { type: "done"; fileCount: number }
  | { type: "error"; message: string };

export interface ChatRequest {
  sessionId: string;
  transcript: string;
}
