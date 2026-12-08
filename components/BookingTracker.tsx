"use client";

import { useEffect } from "react";
import { trackBookingOnce } from "@/lib/metaPixel";

type Props = {
  /** Set only when Calendly redirected here right after a booking. */
  bookingId: string;
  firstName: string;
  email: string;
};

/* Requests already in flight, so a double render never sends twice. */
const inFlight = new Set<string>();

function once(key: string) {
  try {
    if (window.localStorage.getItem(key)) return false;
  } catch {
    // Storage blocked: carry on, at worst a reload counts twice.
  }
  return true;
}

function remember(key: string) {
  try {
    window.localStorage.setItem(key, "1");
  } catch {}
}

/*
 * After a Calendly booking (Calendly redirects here with the event details):
 * - Brevo: adds the person to "Strategisamtal bokade", which sends the prep email.
 * - Meta: Schedule + Lead, unless the embedded calendar on /strategisession already
 *   sent them for this booking (same booking id → counted once).
 */
export default function BookingTracker({ bookingId, firstName, email }: Props) {
  useEffect(() => {
    if (!bookingId) return;

    // Already sent by the embedded calendar on /strategisession for on-site bookings.
    trackBookingOnce(bookingId);

    const brevoKey = `brevo-booking-${bookingId}`;
    if (email && once(brevoKey) && !inFlight.has(brevoKey)) {
      inFlight.add(brevoKey);
      fetch("/api/strategisamtal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, email }),
        keepalive: true,
      })
        .then((r) => r.json())
        .then((r) => {
          // Only remember a confirmed signup, so a failed one is retried on reload.
          if (r?.ok === true) remember(brevoKey);
        })
        .catch(() => {})
        .finally(() => inFlight.delete(brevoKey));
    }
  }, [bookingId, firstName, email]);

  return null;
}
