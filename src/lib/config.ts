export function isDemoMode() {
  return process.env.MAK_DEMO_MODE === "true";
}

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
}

export function hasBlobStorage() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN),
  );
}

export function hasEmail() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

export function getEmailFrom() {
  return process.env.RESEND_FROM_EMAIL ?? "M.A.K <onboarding@resend.dev>";
}

export function getOwnerEmail() {
  const value = isDemoMode()
    ? process.env.MAK_DEMO_OWNER_EMAIL
    : process.env.MAK_OWNER_EMAIL;
  return value?.trim().toLowerCase() || null;
}
