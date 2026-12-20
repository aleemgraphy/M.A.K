export function isDemoMode() {
  return process.env.MAK_DEMO_MODE === "true";
}

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
}

export function hasObjectStorage() {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3,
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
