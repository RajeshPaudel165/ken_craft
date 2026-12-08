// Server only. Uploaded files, kept in the database under random names.
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { storedFile } from "@/db/schema";

export const MAX_UPLOAD = 5 * 1024 * 1024;
export type FileKind = "product" | "certificate";

export async function storeFile(kind: FileKind, contentType: string, bytes: Buffer, extension: string) {
  const key = `${randomBytes(16).toString("hex")}.${extension}`;
  await db.insert(storedFile).values({ key, kind, contentType, bytes });
  return key;
}

// The kind is part of the lookup, so the public photo address can never return a certificate.
export async function readStoredFile(kind: FileKind, key: string) {
  const [file] = await db.select().from(storedFile).where(and(eq(storedFile.key, key), eq(storedFile.kind, kind)));
  return file;
}

export const deleteStoredFile = (key: string) => db.delete(storedFile).where(eq(storedFile.key, key));

// Re-encoded, so what is served is always a plain image with no hidden data or location.
export async function preparePhoto(upload: Buffer): Promise<Buffer | null> {
  try {
    const { default: sharp } = await import("sharp");
    const image = sharp(upload, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return null;
    return await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
  } catch {
    return null;
  }
}
