"use client";

import { useState } from "react";
import VideoCover from "@/components/VideoCover";

type Props = {
  src: string;
  /** Cover photo shown before play. */
  image?: string;
  imagePosition?: string;
  subtitle?: string;
  sizes?: string;
  /** Embed URL (e.g. Vimeo) shown instead if the mp4 is missing or can't be played. */
  fallbackEmbed?: string;
};

/*
 * Ola's video, self-hosted. Nothing is downloaded until the visitor presses play:
 * the cover (photo + play button) is shown first, then swapped for the video with
 * the browser's own controls (play/pause, time, volume, fullscreen).
 * Used on /infor-strategisamtalet and /strategisession.
 */
export default function PrepVideo({
  src,
  image = "/images/ola-kontakt.jpg",
  imagePosition = "50% 28%",
  subtitle = "Tillväxtcoach · 6 min",
  sizes,
  fallbackEmbed,
}: Props) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  if (playing && failed && fallbackEmbed) {
    return (
      <iframe
        src={fallbackEmbed}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="absolute inset-0 h-full w-full bg-black"
        title="Ola Wallström"
      />
    );
  }

  if (playing) {
    return (
      <video
        src={src}
        autoPlay
        controls
        playsInline
        preload="auto"
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full bg-black"
      />
    );
  }

  return (
    <VideoCover
      onPlay={() => setPlaying(true)}
      image={image}
      imagePosition={imagePosition}
      subtitle={subtitle}
      sizes={sizes}
    />
  );
}
