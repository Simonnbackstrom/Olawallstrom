import Image from "next/image";

type Props = {
  onPlay: () => void;
  image: string;
  /** CSS object-position for the photo, e.g. "50% 28%". */
  imagePosition?: string;
  title?: string;
  subtitle?: string;
  label?: string;
  sizes?: string;
};

/*
 * Cover shown before a video starts: Ola's photo, an orange play button and a caption.
 * Shared by the prep video (/infor-strategisamtalet) and the hero video
 * (/strategisession), so both behave and look the same.
 */
export default function VideoCover({
  onPlay,
  image,
  imagePosition = "50% 28%",
  title = "Ola Wallström",
  subtitle = "Tillväxtcoach",
  label = "Spela filmen",
  sizes = "(min-width: 768px) 768px, 100vw",
}: Props) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={label}
      className="group absolute inset-0 h-full w-full cursor-pointer"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        className="object-cover opacity-50"
        style={{ objectPosition: imagePosition }}
      />
      <span className="absolute inset-0 bg-gradient-to-t from-[#0f2742]/90 via-[#0f2742]/25 to-transparent" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-[color:var(--glod)] inline-flex items-center justify-center shadow-[0_14px_36px_-8px_rgba(242,106,46,0.85)] transition-transform duration-200 group-hover:scale-105">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="white" aria-hidden className="ml-1">
            <polygon points="7 4 20 12 7 20 7 4" />
          </svg>
        </span>
      </span>
      <span className="absolute left-4 bottom-4 md:left-6 md:bottom-5 text-left leading-tight">
        <span className="block text-[0.9rem] md:text-[1rem] font-semibold text-white">{title}</span>
        <span className="block text-[0.78rem] md:text-[0.85rem] text-white/70">{subtitle}</span>
      </span>
    </button>
  );
}
