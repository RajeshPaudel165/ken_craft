// What a file really is, from its first bytes. The name and the browser's label are not trusted.
export function certificateType(file: Buffer): { type: string; extension: string } | null {
  if (file.subarray(0, 5).toString("latin1") === "%PDF-") return { type: "application/pdf", extension: "pdf" };
  if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { type: "image/jpeg", extension: "jpg" };
  if (file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { type: "image/png", extension: "png" };
  return null;
}
