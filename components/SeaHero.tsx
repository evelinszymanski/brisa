"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

/**
 * Decorative aerial sea video strip. Only plays if the user did not ask for reduced motion or data saving,
 * pauses when it leaves the screen or the tab is hidden, and has a pause button (WCAG 2.2.2).
 */
export function SeaHero() {
  const t = useTranslations("Hero");
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Pause requested by the user: holds even if the video becomes visible again.
  const userPaused = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as NavigatorWithConnection).connection?.saveData === true;
    if (reduce || saveData) {
      userPaused.current = true;
      return;
    }
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden && !userPaused.current) void video.play().catch(() => {});
      else video.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      sync();
    });
    io.observe(video);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      void video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  // Positioned inside the home hero (relative section): the video is the background, at the bottom, with its top edge faded out.
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-[1] h-[280px] overflow-hidden mask-[linear-gradient(to_bottom,transparent_0,#000_150px)] sm:h-[380px]"
      >
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          poster="/media/mar-poster.jpg"
          className="block h-full w-full -scale-y-100 object-cover object-[50%_75%]"
        >
          <source src="/media/mar-854.mp4" type="video/mp4" media="(max-width: 700px)" />
          <source src="/media/mar-1280.mp4" type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!playing}
        className="absolute right-6 bottom-3.5 z-[3] inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ocean-900 shadow-[0_2px_10px_rgba(11,42,60,0.2)]"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={playing ? "M9 5v14M15 5v14" : "M8 5l11 7-11 7z"} />
        </svg>
        {playing ? t("pause") : t("play")}
      </button>
    </>
  );
}
