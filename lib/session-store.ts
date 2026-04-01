import type { Session, SessionMessage } from "@/types/session";

const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour

const sessions = new Map<string, Session>();

// Periodic cleanup
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 5 * 60 * 1000); // every 5 minutes

export function createSession(id: string): Session {
  const session: Session = {
    id,
    createdAt: Date.now(),
    messages: [],
    files: {},
  };
  sessions.set(id, session);
  return session;
}

export function getSession(id: string): Session | null {
  return sessions.get(id) ?? null;
}

export function getOrCreateSession(id: string): Session {
  return getSession(id) ?? createSession(id);
}

export function addMessage(id: string, message: SessionMessage): void {
  const session = sessions.get(id);
  if (session) {
    session.messages.push(message);
  }
}

export function updateFiles(
  id: string,
  files: Record<string, string>,
): void {
  const session = sessions.get(id);
  if (session) {
    Object.assign(session.files, files);
  }
}

export function deleteSession(id: string): boolean {
  return sessions.delete(id);
}
