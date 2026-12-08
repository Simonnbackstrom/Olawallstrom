"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { PREP_PATH } from "@/lib/strategyPrep";
import { trackBookingOnce } from "@/lib/metaPixel";

const CALENDLY_URL = "https://calendly.com/olawallstrom/30min";

/* Calendly needs this much room before it reports its own height. */
const DEFAULT_HEIGHT = { mobile: 1060, desktop: 720 };

type CalendlyMessage = {
  event?: string;
  payload?: { height?: string; invitee?: { uri?: string } };
};

/*
 * Calendly's booking calendar, inside the page (no new tab).
 *
 * When a booking is made (Calendly's calendly.event_scheduled message), Meta gets
 * Schedule + Lead here, on the page the ad sent the visitor to.
 * Calendly then sends the visitor on to /infor-strategisamtalet with the booking
 * details (Calendly: event type → Confirmation page → redirect), where the Brevo prep
 * email is sent. That page uses the same booking id, so Meta counts the booking once.
 * If the redirect does not happen within a few seconds, we go there ourselves.
 */
/* Calendly needs to know which site it is embedded on, so the URL is built in the browser. */
const noSubscribe = () => () => {};
function embedSrc() {
  const url = new URL(CALENDLY_URL);
  url.searchParams.set("embed_domain", window.location.host);
  url.searchParams.set("embed_type", "Inline");
  url.searchParams.set("primary_color", "f26a2e");
  return url.toString();
}

export default function CalendlyEmbed() {
  const src = useSyncExternalStore(noSubscribe, embedSrc, () => null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    let fallback: number | undefined;

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com") return;
      const data = e.data as CalendlyMessage;
      if (!data || typeof data.event !== "string") return;

      if (data.event === "calendly.page_height") {
        const h = parseInt(data.payload?.height ?? "", 10);
        if (h > 300) setHeight(h);
      }

      if (data.event === "calendly.event_scheduled") {
        const id = data.payload?.invitee?.uri?.split("/").pop() ?? "";
        // Meta Schedule + Lead right here, on the page the ad sent the visitor to.
        trackBookingOnce(id);
        window.clearTimeout(fallback);
        fallback = window.setTimeout(() => {
          const next = new URL(PREP_PATH, window.location.origin);
          if (id) next.searchParams.set("invitee_uuid", id);
          window.location.assign(next.toString());
        }, 4000);
      }
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-30px_rgba(0,0,0,0.55)]">
      {src ? (
        <iframe
          src={src}
          title="Boka ett strategisamtal med Ola Wallström"
          loading="lazy"
          className="block w-full border-0 h-[var(--cal-h-m)] md:h-[var(--cal-h-d)]"
          style={
            {
              "--cal-h-m": `${height ?? DEFAULT_HEIGHT.mobile}px`,
              "--cal-h-d": `${height ?? DEFAULT_HEIGHT.desktop}px`,
            } as CSSProperties
          }
        />
      ) : (
        <div className="h-[1060px] md:h-[720px]" aria-hidden />
      )}
    </div>
  );
}
