import { z } from "zod";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { findApplication, findCertificate } from "@/lib/buyers";
import { readStoredFile } from "@/lib/files";

// Private: account staff only, never cached, and every viewing is recorded.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireSection("accounts");
  const { id } = await params;
  const certificate = z.string().uuid().safeParse(id).success ? await findCertificate(id) : undefined;
  const file = certificate && (await readStoredFile("certificate", certificate.storageKey));
  if (!file) return new Response("Not found", { status: 404 });
  await recordAudit(session, "viewed resale certificate", "buyer_account", id, (await findApplication(id))?.company ?? id);
  const extension = file.key.split(".").pop();
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `attachment; filename="resale-certificate.${extension}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
