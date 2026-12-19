"use server";

import { prisma } from "@/lib/prisma";
import { getFirstIssue, newsletterSchema } from "@/lib/validation";

export type NewsletterState = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function subscribeToNewsletter(
  _previousState: NewsletterState | null,
  formData: FormData,
): Promise<NewsletterState> {
  if (String(formData.get("website") ?? "").trim()) {
    return { ok: true, message: "You’re on the list. Welcome to M.A.K." };
  }

  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, error: getFirstIssue(parsed.error) };

  await prisma.customerProfile.upsert({
    where: { email: parsed.data.email },
    create: {
      email: parsed.data.email,
      marketingOptIn: true,
      marketingOptInAt: new Date(),
    },
    update: {
      marketingOptIn: true,
      marketingOptInAt: new Date(),
    },
  });

  return { ok: true, message: "You’re on the list. Welcome to M.A.K." };
}
