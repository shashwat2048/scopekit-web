"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { shortEmbed, shortPoster, type Short } from "@/lib/shorts";
import styles from "./shorts.module.css";

type ShortCardProps = { short: Short; /** One card at a time: the pressed one, or the newest before anyone presses. */
  large: boolean; playing: boolean; onPlay: (id: string) => void };

/** The playing video. It pauses, and keeps its place, whenever nobody can be watching it. */
function Player({ id, title }: { id: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const player = frame.current;
    if (!player) return;
    // Focus follows the press, so the keyboard lands on the player.
    player.focus({ preventScroll: true });
    const command = JSON.stringify({ event: "command", func: "pauseVideo", args: [] });
    const pause = () => player.contentWindow?.postMessage(command, new URL(shortEmbed(id)).origin);

    // Scrolled away, sideways in the shelf too. The first report comes before it has played.
    let seen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.3;
        if (seen && !visible) pause();
        seen = visible;
      },
      { threshold: 0.3 },
    );
    observer.observe(player);
    const onTab = () => document.hidden && pause();
    document.addEventListener("visibilitychange", onTab);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onTab);
      // Next keeps the last page alive in the background, so leaving it has to pause as well.
      pause();
    };
  }, [id]);

  return (
    <iframe
      ref={frame}
      className={styles.poster}
      src={`${shortEmbed(id)}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      // YouTube refuses to play without a referrer.
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

export function ShortCard({ short: { id, title, hook }, large, playing, onPlay }: ShortCardProps) {
  return (
    <li data-short={id} className={cx(styles.card, large && styles.large)}>
      <div className={styles.stand}>
        {playing ? (
          <Player id={id} title={title} />
        ) : (
          <button type="button" className={styles.poster} aria-label={`Play ${title}`} onClick={() => onPlay(id)}>
            <Poster id={id} />
            <svg className={styles.play} viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="30" />
              <path d="M26 20.5v23a2 2 0 0 0 3 1.7l19-11.5a2 2 0 0 0 0-3.4L29 18.8a2 2 0 0 0-3 1.7z" />
            </svg>
          </button>
        )}
      </div>
      <h3 className={large ? "mt-5" : "mt-5 font-sans text-base font-bold tracking-normal not-italic"}>{title}</h3>
      <p className={large ? "mt-2" : "mt-1.5 text-small"}>{hook}</p>
    </li>
  );
}

function Poster({ id }: { id: string }) {
  const [small, setSmall] = useState(false);

  // A missing size arrives as a grey 120 pixel picture that loads normally, so its width gives it away.
  function check(image: HTMLImageElement | null) {
    if (image?.complete && image.naturalWidth > 0 && image.naturalWidth <= 120) setSmall(true);
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- YouTube already serves it resized and cached
    <img
      ref={check}
      src={shortPoster(id, small ? "hqdefault" : "maxresdefault")}
      width={small ? 480 : 1280}
      height={small ? 360 : 720}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={(event) => check(event.currentTarget)}
      onError={() => setSmall(true)}
    />
  );
}
