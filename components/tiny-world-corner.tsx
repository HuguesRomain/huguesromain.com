"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import type { Locale } from "@/content/types";

const HREF = "/tiny-world";
const OPEN_MS = 620;

/**
 * Folded page corner, top right. The page peels back over the 3D room served
 * from public/tiny-world (synced by the tiny world project's sync-site.sh).
 */
export function TinyWorldCorner({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "";
  const [opening, setOpening] = useState(false);

  // Coming back with the browser's back button restores the page as it was left.
  useEffect(() => {
    const reset = () => setOpening(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Recto's legal pages are linked from the App Store: keep them bare.
  if (pathname.includes("/recto/")) return null;

  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    setOpening(true);
    window.setTimeout(() => {
      // Static page outside the app router: a full navigation is what we want.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(HREF);
    }, OPEN_MS);
  };

  return (
    // A plain <a>: the tiny world is a static page, not a Next.js route.
    <a
      href={HREF}
      onClick={open}
      className="peel"
      data-opening={opening || undefined}
      aria-label={
        locale === "fr"
          ? "Discover Hugues's tiny world : visiter mon bureau en 3D"
          : "Discover Hugues's tiny world: visit my desk in 3D"
      }
    >
      <span aria-hidden className="peel-world">
        <span className="peel-room" />
      </span>
      <svg
        aria-hidden
        className="peel-flap"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="peel-paper"
            gradientUnits="userSpaceOnUse"
            x1="50"
            y1="50"
            x2="8"
            y2="92"
          >
            <stop offset="0" stopColor="var(--peel-crease)" />
            <stop offset="0.1" stopColor="var(--peel-light)" />
            <stop offset="0.55" stopColor="var(--peel-paper)" />
            <stop offset="1" stopColor="var(--peel-edge)" />
          </linearGradient>
        </defs>
        <path
          fill="url(#peel-paper)"
          d="M0 0 L100 100 C74 95 40 91 12 94 C7 94.500 5.500 92 6 87.500 C9 58 5.500 26 0 0Z"
        />
      </svg>
      <span aria-hidden className="peel-text">
        <span>Discover</span>
        Hugues&rsquo;s tiny world
      </span>
    </a>
  );
}
