"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireSection } from "@/lib/auth/guard";
import { markHandled } from "@/lib/messages";

export async function markHandledAction(formData: FormData) {
  await requireSection("messages");
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (id.success) await markHandled(id.data);
  refresh();
}
