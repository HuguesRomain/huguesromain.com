"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Locale } from "@/content/types";
import {
  listenToHistory,
  openTinyWorld,
  prefetchTinyWorld,
  prepareTinyWorld,
  TINY_WORLD_HREF,
} from "@/lib/tiny-world";

/** Building the room keeps the page busy: only for a pointer that lingers. */
const HOVER_MS = 140;

/** Shiny button that reveals the page was a screen in a 3D room all along. */
export function TinyWorldButton({ locale }: { locale: Locale }) {
  const [waiting, setWaiting] = useState(false);

  const hover = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(prefetchTinyWorld, 3000);
    const stop = listenToHistory();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(hover.current);
      stop();
    };
  }, []);

  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setWaiting(true);
    void openTinyWorld().finally(() => setWaiting(false));
  };
  const prepare = () => void prepareTinyWorld().catch(() => {});

  return (
    // A plain <a>: the tiny world is a static page, not a Next.js route.
    <a
      href={TINY_WORLD_HREF}
      onClick={open}
      onPointerEnter={() => {
        hover.current = window.setTimeout(prepare, HOVER_MS);
      }}
      onPointerLeave={() => window.clearTimeout(hover.current)}
      onPointerDown={prepare}
      onFocus={prepare}
      className="shiny-button"
      data-waiting={waiting || undefined}
      aria-busy={waiting || undefined}
    >
      <span aria-hidden className="shiny-button-glow" />
      <span aria-hidden className="shiny-button-rim" />
      <span className="shiny-button-face">
        {locale === "fr"
          ? "Visiter le tinyworld de Hugues"
          : "Visit Hugues’s tinyworld"}
        <span aria-hidden className="shiny-button-sheen" />
      </span>
    </a>
  );
}
