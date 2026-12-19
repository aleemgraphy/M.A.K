const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Start of the current calendar day in Uganda (Africa/Kampala, UTC+3). */
export function startOfDayEAT(now = new Date()) {
  const shifted = new Date(now.getTime() + EAT_OFFSET_MS);
  return new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
      EAT_OFFSET_MS,
  );
}

/** Start date for a rolling window that includes today. */
export function startOfWindowEAT(days: number, now = new Date()) {
  return new Date(startOfDayEAT(now).getTime() - (days - 1) * DAY_MS);
}

export function eastAfricaGreeting(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-UG", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Africa/Kampala",
    }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function longDateEAT(now = new Date()) {
  return new Intl.DateTimeFormat("en-UG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Kampala",
  }).format(now);
}
