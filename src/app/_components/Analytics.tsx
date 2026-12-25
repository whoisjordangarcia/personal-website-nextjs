"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { env } from "@/env";
import { SITE_URL } from "@/lib/site";

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, unknown>) => void;
      trackView?: (url: string) => void;
    };
  }
}

/**
 * Track a custom event with Tally analytics
 *
 * @public kept for custom events even while nothing calls it
 */
export function trackEvent(event: string, data?: Record<string, unknown>) {
  window.umami?.track(event, data);
}

/**
 * Check if a URL is external (different host)
 */
function isExternalLink(href: string): boolean {
  try {
    const url = new URL(href, window.location.origin);
    return url.host !== window.location.host;
  } catch {
    return false;
  }
}

const TALLY_SCRIPT_URL = "https://tally.sahgood.com/script.js";
const TALLY_WEBSITE_ID = "fc443b28-935e-4441-8347-83a4ad6cd7d8";
// Keeps localhost and Vercel previews out of the stats.
const TALLY_DOMAINS = new URL(SITE_URL).hostname;

export function Analytics() {
  // Tally (self-hosted, Umami-compatible). Public values, so they live in code rather than in
  // Vercel env vars; NEXT_PUBLIC_TALLY_* override them only as a
  // matching pair pointing at a Tally host.
  // The pair only comes from env when env points at a Tally host, so a stale id left in
  // Vercel can never be sent to Tally (or vice versa).
  const envIsTally =
    env.NEXT_PUBLIC_TALLY_SCRIPT_URL?.includes("tally.sahgood.com") ?? false;
  const websiteId = envIsTally
    ? env.NEXT_PUBLIC_TALLY_WEBSITE_ID
    : TALLY_WEBSITE_ID;
  const scriptUrl = envIsTally
    ? env.NEXT_PUBLIC_TALLY_SCRIPT_URL
    : TALLY_SCRIPT_URL;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollDepthTracked = useRef<Set<number>>(new Set());

  // Track page views on route change
  useEffect(() => {
    if (!websiteId) return;
    const search = searchParams.toString();
    const url = pathname + (search ? `?${search}` : "");
    window.umami?.trackView?.(url);
    // Reset scroll depth tracking on page change
    scrollDepthTracked.current = new Set();
  }, [websiteId, pathname, searchParams]);

  // Track link clicks with external link detection
  useEffect(() => {
    if (!websiteId) return;
    function handleClick(e: MouseEvent) {
      const target = e.target as Element | null;
      if (!target) return;
      const anchor = target.closest("a");
      if (anchor instanceof HTMLAnchorElement && anchor.href) {
        const isExternal = isExternalLink(anchor.href);
        window.umami?.track(isExternal ? "external_link_click" : "link_click", {
          href: anchor.href,
          text: anchor.textContent.trim().slice(0, 50),
        });
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [websiteId]);

  // Track scroll depth at 25%, 50%, 75%, and 100%
  useEffect(() => {
    if (!websiteId) return;
    const thresholds = [25, 50, 75, 100];

    function handleScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const scrollPercent = Math.round((scrollTop / docHeight) * 100);

      for (const threshold of thresholds) {
        if (
          scrollPercent >= threshold &&
          !scrollDepthTracked.current.has(threshold)
        ) {
          scrollDepthTracked.current.add(threshold);
          window.umami?.track("scroll_depth", {
            depth: threshold,
            path: pathname,
          });
        }
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [websiteId, pathname]);

  if (!websiteId || !scriptUrl) return null;

  return (
    <Script
      src={scriptUrl}
      data-website-id={websiteId}
      data-domains={TALLY_DOMAINS}
      strategy="afterInteractive"
    />
  );
}
