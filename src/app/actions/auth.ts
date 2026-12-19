"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_SESSION_COOKIE, safeNextPath } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";

export async function demoSignIn(formData: FormData) {
  if (!isDemoMode()) {
    redirect("/sign-in");
  }

  const role = String(formData.get("role") ?? "");
  if (role !== "owner" && role !== "shopper") {
    redirect("/sign-in?error=role");
  }

  const fallback = role === "owner" ? "/admin" : "/account";
  const next = safeNextPath(String(formData.get("next") ?? ""), fallback);
  const cookieStore = await cookies();
  cookieStore.set(DEMO_SESSION_COOKIE, role, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(next);
}

export async function demoSignOut() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_SESSION_COOKIE);
  }
  redirect("/");
}
