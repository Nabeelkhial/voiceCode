import archiver from "archiver";
import { Readable } from "node:stream";

export function createZipFromFiles(
  files: Record<string, string>,
): ReadableStream<Uint8Array> {
  const archive = archiver("zip", { zlib: { level: 9 } });

  for (const [path, content] of Object.entries(files)) {
    archive.append(content, { name: path });
  }

  archive.finalize();

  // Convert Node stream to Web ReadableStream
  const nodeStream = Readable.from(archive);
  return new ReadableStream({
    start(controller) {
      nodeStream.on("data", (chunk) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      nodeStream.on("end", () => {
        controller.close();
      });
      nodeStream.on("error", (err) => {
        controller.error(err);
      });
    },
  });
}
