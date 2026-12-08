/*
 * Meta (Facebook) Pixel, loaded ONLY after the visitor has accepted
 * "Analys & marknadsföring" in the cookie banner (lib/consent.ts).
 *
 * - No choice yet:  nothing is loaded and no cookie is set. The current page and
 *                   any events wait in memory and are sent if the visitor accepts.
 * - Accepted:       the pixel loads and everything that was waiting is sent.
 * - Declined:       nothing is sent. If the visitor withdraws consent later, the pixel
 *                   is told to stop (consent revoke) and the _fbp/_fbc cookies are removed.
 *
 * Events sent to Meta (with consent):
 * - PageView                    every page
 * - Lead + CompleteRegistration webinar signup on the paid page /webinar (confirmed by Brevo)
 * - WebinarRegistrationOrganic (custom) webinar signup on /live-webinar (confirmed by Brevo)
 * - Lead + Schedule             meeting booked in Calendly: fired by the embedded calendar on
 *                               /strategisession the moment the booking is made; for bookings
 *                               made directly at Calendly, on /infor-strategisamtalet instead.
 *                               Once per booking (trackBookingOnce), with eventID for Meta.
 * - Lead + Contact              contact form sent (/kontakt)
 * - Lead                        Ägartipset newsletter signup (/inspiration)
 * - WarmupFormSubmitted (custom) webinar warm-up questionnaire sent (/webinar/uppvarmning)
 * - StrategyPrepSubmitted (custom) self-assessment before a strategy call (/infor-strategisamtalet)
 */

import { readConsent, type ConsentPrefs } from "@/lib/consent";

export const META_PIXEL_ID = "1519376236089915";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

type ConsentState = "granted" | "denied" | "unknown";

let lastPageView: string | null = null;
const pendingEvents: unknown[][] = [];
let listening = false;
let revoked = false;

function consentState(): ConsentState {
  const prefs = readConsent();
  if (!prefs) return "unknown";
  return prefs.analytics ? "granted" : "denied";
}

/* Meta's standard base code. Only called once consent is granted. */
function injectPixel() {
  if (window.fbq) {
    // Loaded earlier in this visit, then consent was withdrawn and given again.
    if (revoked) {
      window.fbq("consent", "grant");
      revoked = false;
    }
    return;
  }
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("init", META_PIXEL_ID);
}

function deleteMetaCookies() {
  const host = window.location.hostname;
  const root = host.replace(/^www\./, "");
  const domains = ["", `; domain=${host}`, `; domain=.${root}`];
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

function sendPageView(path: string) {
  if (lastPageView === path) return;
  injectPixel();
  lastPageView = path;
  window.fbq?.("track", "PageView");
}

function onConsentChange(event: Event) {
  const prefs = (event as CustomEvent<ConsentPrefs>).detail;

  if (prefs?.analytics) {
    // Accepted: send the page the visitor is on, then whatever was waiting.
    lastPageView = null;
    sendPageView(window.location.pathname);
    for (const args of pendingEvents.splice(0)) window.fbq?.(...args);
    return;
  }

  // Declined or withdrawn.
  pendingEvents.length = 0;
  lastPageView = null;
  if (window.fbq) {
    window.fbq("consent", "revoke");
    revoked = true;
  }
  deleteMetaCookies();
}

function ensureConsentListener() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("cookie-consent-change", onConsentChange);
}

/* Sends now with consent, waits while the visitor hasn't chosen, drops if declined. */
function send(args: unknown[]): ConsentState {
  ensureConsentListener();
  const state = consentState();
  if (state === "granted") {
    injectPixel();
    window.fbq?.(...args);
  } else if (state === "unknown") {
    pendingEvents.push(args);
  }
  return state;
}

/* Loads the pixel, but only if the visitor has accepted. */
export function loadMetaPixel() {
  if (typeof window === "undefined") return;
  ensureConsentListener();
  if (consentState() === "granted") injectPixel();
}

/* One PageView per page, even if React runs the effect twice. */
export function trackMetaPageView(path: string) {
  if (typeof window === "undefined") return;
  ensureConsentListener();
  const state = consentState();
  // Without a choice yet, the PageView for the current page is sent on accept.
  if (state === "granted") sendPageView(path);
}

/* Sends a standard event. */
export function trackMetaEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  send(["track", event, params]);
}

/* Sends a custom (non-standard) event. */
export function trackMetaCustomEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  send(["trackCustom", event, params]);
}

/*
 * Schedule + Lead for one Calendly booking, sent once per booking however many
 * places report it (the embedded calendar, then the redirect to the prep page).
 * The booking id is also sent as Meta's eventID, so Meta can drop a duplicate too.
 * Only marked as sent when the pixel could actually send it (consent given); if the
 * visitor hasn't chosen yet, the prep page gets another chance after the redirect.
 */
export function trackBookingOnce(bookingId: string) {
  if (typeof window === "undefined" || !bookingId) return;
  const key = `meta-booking-${bookingId}`;
  try {
    if (window.localStorage.getItem(key)) return;
  } catch {
    // Storage blocked: Meta's eventID still prevents double counting.
  }
  const params = { content_name: "Strategisession" };
  const scheduled = send(["track", "Schedule", params, { eventID: `schedule-${bookingId}` }]);
  send(["track", "Lead", params, { eventID: `lead-${bookingId}` }]);
  if (scheduled === "granted") {
    try {
      window.localStorage.setItem(key, "1");
    } catch {}
  }
}
