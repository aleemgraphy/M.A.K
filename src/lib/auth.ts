import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getOwnerEmail, isClerkConfigured, isDemoMode } from "./config";

export const DEMO_SESSION_COOKIE = "mak_demo_session";
export type DemoRole = "owner" | "shopper";
export type Viewer = {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  provider: "demo" | "clerk";
};

async function getDemoViewer(): Promise<Viewer | null> {
  const cookieStore = await cookies();
  const role = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (role === "owner") {
    return {
      id: "demo-owner",
      email: getOwnerEmail() ?? "owner@makbeauty.example",
      name: "M.A.K Owner",
      isAdmin: true,
      provider: "demo",
    };
  }
  if (role === "shopper") {
    return {
      id: "demo-shopper",
      email: "shopper@makbeauty.example",
      name: "Demo Shopper",
      isAdmin: false,
      provider: "demo",
    };
  }
  return null;
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (isDemoMode()) {
    return getDemoViewer();
  }

  if (!isClerkConfigured()) {
    return null;
  }

  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user) return null;

  const email =
    user.primaryEmailAddress?.emailAddress.toLowerCase() ??
    user.emailAddresses.find((item) => item.id === user.primaryEmailAddressId)
      ?.emailAddress.toLowerCase();

  if (!email) return null;

  const name =
    user.fullName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.username ||
    email.split("@")[0];

  const ownerEmail = getOwnerEmail();
  const ownerUserId = process.env.MAK_OWNER_CLERK_USER_ID?.trim();
  const hasGoogleAccount = user.externalAccounts.some((account) =>
    account.provider.toLowerCase().includes("google"),
  );
  const isAdmin =
    Boolean(ownerEmail) &&
    email === ownerEmail &&
    (!ownerUserId || ownerUserId === userId) &&
    hasGoogleAccount;

  return { id: userId, email, name, isAdmin, provider: "clerk" };
});

export async function requireViewer(nextPath = "/account"): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) {
    redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  }
  return viewer;
}

export async function requireAdminPage(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) {
    redirect("/sign-in?next=%2Fadmin");
  }
  if (!viewer.isAdmin) {
    redirect("/account?access=denied");
  }
  return viewer;
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) {
    throw new Error("Admin access required.");
  }
  return viewer;
}

export function safeNextPath(value: string | null | undefined, fallback = "/account") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}
