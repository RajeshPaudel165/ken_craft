import { readStoredFile } from "@/lib/files";

// Product photos only. Names are random and a file never changes, so browsers may keep it.
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const file = /^[a-f0-9]{32}\.webp$/.test(key) && process.env.DATABASE_URL ? await readStoredFile("product", key) : undefined;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: { "Content-Type": file.contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
