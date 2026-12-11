/** Small formatters shared by the profile tabs (dashboard, history, report). */

/** "42 min", "1h 52m", "40 s" for a total of seconds. */
export function formatTotal(secs: number | null | undefined): string {
  const s = Math.max(0, Math.round(secs ?? 0));
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return m ? `${h}h ${m}m` : `${h}h`;
  return `${m} min`;
}

/** "5:02" (minutes:seconds) for one play. */
export function formatClock(secs: number | null | undefined): string {
  if (secs == null) return "—";
  const s = Math.max(0, Math.round(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** "Today", "Yesterday", or "Mon 30 Nov". */
export function dayLabel(iso: string | Date): string {
  const d = new Date(iso);
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

/** "4:12 pm". */
export function timeOfDay(iso: string | Date): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

/** "Today · 4:12 pm", "Yesterday · 6:40 pm", "Mon 30 Nov · 11:20 am". */
export function whenPlayed(iso: string | Date): string {
  return `${dayLabel(iso)} · ${timeOfDay(iso)}`;
}

/** A key that groups plays by calendar day. */
export function dayKey(iso: string | Date): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** Whole years from a date of birth, or null. */
export function ageInYears(dob: string | null | undefined): number | null {
  if (!dob) return null;
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (
    now.getMonth() < b.getMonth() ||
    (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  )
    age -= 1;
  return Math.max(0, age);
}

export const initialOf = (name: string | null | undefined) =>
  (name ?? "").trim().charAt(0).toUpperCase() || "?";
