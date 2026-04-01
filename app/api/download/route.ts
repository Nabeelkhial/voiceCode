import { NextResponse } from "next/server";
import { createZipFromFiles } from "@/lib/zip";

export async function POST(req: Request) {
  let body: { files: Record<string, string> };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.files || Object.keys(body.files).length === 0) {
    return NextResponse.json({ error: "No files to download" }, { status: 400 });
  }

  const zipStream = createZipFromFiles(body.files);

  return new Response(zipStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="voicecode-project.zip"',
    },
  });
}
