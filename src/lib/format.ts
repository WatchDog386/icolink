/**
 * Date formats used across the dashboard, matching Paystack's:
 * lists print "Thursday, September 17, 2026 12:00 PM", detail views
 * "September 17, 2026 12:00 PM", compact columns "Sep 17, 2026".
 *
 * Pinned to Nairobi time so a merchant sees the same timestamp whatever
 * the viewer's machine is set to.
 */
const TZ = "Africa/Nairobi";

const longFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const shortFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "short",
  day: "numeric",
});

const dayMonthFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  month: "short",
  day: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hour: "numeric",
  minute: "2-digit",
});

/** Date-only strings ("2026-09-17") are read as midday Nairobi time, not UTC midnight. */
function toDate(value: string | Date) {
  if (value instanceof Date) return value;
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00+03:00` : value);
}

/** "Thursday, September 17, 2026 12:00 PM" */
export const longDateTime = (v: string | Date) => longFmt.format(toDate(v)).replace(" at ", " ");

/** "September 17, 2026 12:00 PM" */
export const dateTime = (v: string | Date) => dateTimeFmt.format(toDate(v)).replace(" at ", " ");

/** "Sep 17, 2026" */
export const shortDate = (v: string | Date) => shortFmt.format(toDate(v));

/** "Sep 17" */
export const dayMonth = (v: string | Date) => dayMonthFmt.format(toDate(v));

/** "12:00 PM" */
export const clockTime = (v: string | Date) => timeFmt.format(toDate(v));
