import { NextResponse } from "next/server";
import {
  createSession,
  getSession,
  deleteSession,
} from "@/lib/session-store";
import { v4 as uuid } from "uuid";

export async function POST() {
  const id = uuid();
  const session = createSession(id);
  return NextResponse.json({ id: session.id, createdAt: session.createdAt });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing session ID" }, { status: 400 });
  }

  const session = getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: session.id,
    createdAt: session.createdAt,
    messageCount: session.messages.length,
    fileCount: Object.keys(session.files).length,
    files: Object.keys(session.files),
  });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing session ID" }, { status: 400 });
  }

  deleteSession(id);
  return NextResponse.json({ deleted: true });
}
