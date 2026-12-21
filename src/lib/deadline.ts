export type Urgency = "selesai" | "terlambat" | "hari-ini" | "segera" | "aman";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Deadlines within this many days count as "segera" (coming up soon). */
export const SOON_DAYS = 3;

export function getUrgency(dueIso: string, done: boolean, now: Date): Urgency {
  if (done) return "selesai";
  const due = new Date(dueIso);
  const diff = due.getTime() - now.getTime();
  if (diff < 0) return "terlambat";
  const sameDay =
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate();
  if (sameDay) return "hari-ini";
  if (diff <= SOON_DAYS * DAY) return "segera";
  return "aman";
}

export function countdownLabel(dueIso: string, now: Date): string {
  const diff = new Date(dueIso).getTime() - now.getTime();
  const abs = Math.abs(diff);
  let span: string;
  if (abs < HOUR) span = `${Math.max(1, Math.floor(abs / MINUTE))} menit`;
  else if (abs < DAY) span = `${Math.floor(abs / HOUR)} jam`;
  else span = `${Math.floor(abs / DAY)} hari`;
  return diff < 0 ? `Terlambat ${span}` : `${span} lagi`;
}

export const URGENCY_LABEL: Record<Urgency, string> = {
  selesai: "Selesai",
  terlambat: "Terlambat",
  "hari-ini": "Hari ini",
  segera: "Segera",
  aman: "Masih lama",
};
