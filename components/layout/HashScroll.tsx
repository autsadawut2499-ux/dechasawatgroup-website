"use client";

import { useEffect } from "react";

/**
 * After a hard/soft navigation to "/#section", browsers sometimes try to
 * scroll before the homepage sections have painted. Re-scroll once on mount
 * (and again shortly after) so navbar links from subpages like /blog land
 * on the intended section reliably.
 */
export function HashScroll() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash === "#") return;

    const scrollToHash = () => {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    scrollToHash();
    const timer = window.setTimeout(scrollToHash, 120);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
