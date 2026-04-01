export interface SessionMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Session {
  id: string;
  createdAt: number;
  messages: SessionMessage[];
  files: Record<string, string>; // path -> content
}
