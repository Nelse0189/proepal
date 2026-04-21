import type { Booking } from "@/types";

/** Session start chosen by the player, or null if legacy / missing. */
export function formatScheduledStart(booking: Booking): string | null {
  const ts = booking.scheduledStartAt;
  if (!ts || !("toDate" in ts) || typeof ts.toDate !== "function") return null;
  return ts.toDate().toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
