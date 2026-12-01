"use client";

import React from "react";

/**
 * Publishes the fixed bottom bar's rendered height as --bar-h on <html>,
 * so page padding and scroll margins clear it exactly at any width, font
 * or line wrap (instead of a hard-coded guess).
 */
export function useBarHeight(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const update = () =>
      root.style.setProperty(
        "--bar-h",
        `${Math.ceil(el.getBoundingClientRect().height)}px`,
      );
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--bar-h");
    };
  }, [ref]);
}
