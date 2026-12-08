"use client";

import PrepVideo from "@/components/PrepVideo";

/*
 * Ola's VIP-coaching video, self-hosted like the video on /infor-strategisamtalet and
 * shown with the same player: cover + play button, then the browser's own controls.
 * Put the mp4 (downloaded from Vimeo, video 1198692854) at this path in public/.
 */
const HERO_VIDEO_SRC = "/videos/strategisession.mp4";

/* Used only until the mp4 above is in place (or if it can't be played). */
const HERO_VIDEO_FALLBACK =
  "https://player.vimeo.com/video/1198692854?autoplay=1&muted=0&playsinline=1&title=0&byline=0&portrait=0&badge=0&dnt=1";

const STATS = [
  { num: "650+", label: "Coachade bolagsägare", mobile: true },
  { num: "25 år", label: "Som serieentreprenör", mobile: true, accent: true },
  { num: "8", label: "Egna bolag byggda", mobile: false },
  { num: "100×", label: "Tillväxt hos en kund", mobile: false },
];

export default function StrategyHero() {
  return (
    <section className="relative pt-28 md:pt-40 pb-20 md:pb-28 sec-papper overflow-hidden">
      <div className="container-site relative text-center">
        <h1 className="reveal reveal-d1 max-w-4xl mx-auto hyphens-none [word-break:keep-all]">
          Fullt huvud, team som väntar, och allt{" "}
          <em>landar på dig.</em>
        </h1>

        <p className="reveal reveal-d2 mt-7 text-[1.15rem] md:text-[1.25rem] text-ink-soft max-w-2xl mx-auto leading-relaxed">
          För dig som driver ett företag som omsätter mellan 10–50 miljoner och vill växa vidare.
        </p>

        <div className="reveal reveal-d3 mt-12 max-w-4xl mx-auto">
          <div className="relative aspect-video rounded-3xl overflow-hidden shadow-[0_30px_80px_-20px_rgba(23,59,96,0.3)] ring-1 ring-[color:var(--marin)]/10 bg-[#0f2742]">
            <PrepVideo
              src={HERO_VIDEO_SRC}
              image="/images/ola-hero.jpg"
              imagePosition="30% 30%"
              subtitle="Tillväxtcoach · 15 min"
              sizes="(min-width: 1024px) 896px, 100vw"
              fallbackEmbed={HERO_VIDEO_FALLBACK}
            />
          </div>
        </div>

        <div className="reveal reveal-d4 mt-10 flex flex-col items-center gap-5">
          <a
            href="#boka"
            className="btn-primary !px-9 !py-[18px] !text-[1rem] md:!text-[1.05rem] shadow-[0_14px_32px_-10px_rgba(242,106,46,0.55)] hover:shadow-[0_18px_38px_-10px_rgba(242,106,46,0.65)]"
          >
            Boka kostnadsfritt strategisamtal
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </a>
        </div>

        <dl className="reveal reveal-d5 mt-14 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 max-w-4xl mx-auto">
          {STATS.map((st) => (
            <div
              key={st.label}
              className={`flex flex-col-reverse justify-end text-center ${
                st.mobile ? "" : "hidden md:flex"
              }`}
            >
              <dt className="mt-3 text-[0.85rem] text-muted">{st.label}</dt>
              <dd
                className={`font-bold text-[2.2rem] md:text-[2.6rem] leading-none ${
                  st.accent ? "text-[color:var(--glod)]" : "text-[color:var(--marin)]"
                }`}
              >
                {st.num}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
