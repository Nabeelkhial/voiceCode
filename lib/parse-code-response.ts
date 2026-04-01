import type { ChatSSEEvent } from "@/types/api";
import { detectLanguage } from "@/types/editor";

const FILE_START = /^---FILE:\s*(.+?)---$/;
const FILE_END = /^---END FILE---$/;

type ParserState = "preamble" | "file_content";

/**
 * Streaming parser for Claude's ---FILE: path--- / ---END FILE--- format.
 * Processes accumulated text and emits structured events.
 */
export class CodeResponseParser {
  private state: ParserState = "preamble";
  private currentFile: string | null = null;
  private buffer = "";
  private preambleBuffer = "";
  private fileContentBuffer = "";
  private emittedPreamble = false;
  private filesCreated = 0;

  processChunk(chunk: string): ChatSSEEvent[] {
    const events: ChatSSEEvent[] = [];
    this.buffer += chunk;

    // Process complete lines
    while (true) {
      const newlineIndex = this.buffer.indexOf("\n");
      if (newlineIndex === -1) break;

      const line = this.buffer.slice(0, newlineIndex);
      this.buffer = this.buffer.slice(newlineIndex + 1);

      const lineEvents = this.processLine(line);
      events.push(...lineEvents);
    }

    return events;
  }

  private processLine(line: string): ChatSSEEvent[] {
    const events: ChatSSEEvent[] = [];

    if (this.state === "preamble") {
      const fileMatch = line.match(FILE_START);
      if (fileMatch) {
        // Emit accumulated preamble before first file
        if (!this.emittedPreamble && this.preambleBuffer.trim()) {
          events.push({ type: "preamble", text: this.preambleBuffer.trim() });
          this.emittedPreamble = true;
        }
        // Start new file
        this.currentFile = fileMatch[1]!.trim();
        this.fileContentBuffer = "";
        this.state = "file_content";
        events.push({
          type: "file_start",
          filePath: this.currentFile,
          language: detectLanguage(this.currentFile),
        });
      } else {
        this.preambleBuffer += line + "\n";
      }
    } else if (this.state === "file_content") {
      if (FILE_END.test(line)) {
        // End current file
        events.push({ type: "file_end", filePath: this.currentFile! });
        this.filesCreated++;
        this.currentFile = null;
        this.state = "preamble";
      } else {
        // Check if this line starts a new file (missing END FILE marker)
        const fileMatch = line.match(FILE_START);
        if (fileMatch) {
          // Auto-close previous file
          events.push({ type: "file_end", filePath: this.currentFile! });
          this.filesCreated++;

          // Start new file
          this.currentFile = fileMatch[1]!.trim();
          this.fileContentBuffer = "";
          events.push({
            type: "file_start",
            filePath: this.currentFile,
            language: detectLanguage(this.currentFile),
          });
        } else {
          // Emit code delta
          this.fileContentBuffer += line + "\n";
          events.push({
            type: "code_delta",
            filePath: this.currentFile!,
            content: line + "\n",
          });
        }
      }
    }

    return events;
  }

  finish(): ChatSSEEvent[] {
    const events: ChatSSEEvent[] = [];

    // Emit any remaining preamble
    if (!this.emittedPreamble && this.preambleBuffer.trim()) {
      events.push({ type: "preamble", text: this.preambleBuffer.trim() });
    }

    // Auto-close any open file
    if (this.currentFile) {
      events.push({ type: "file_end", filePath: this.currentFile });
      this.filesCreated++;
    }

    // Handle remaining buffer as final code delta
    if (this.buffer.trim() && this.currentFile) {
      events.push({
        type: "code_delta",
        filePath: this.currentFile,
        content: this.buffer,
      });
    }

    events.push({ type: "done", fileCount: this.filesCreated });
    return events;
  }
}
