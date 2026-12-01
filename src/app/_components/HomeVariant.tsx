"use client";

import React from "react";
import AgentConsole from "./agent/AgentConsole";
import type { AgentArticle } from "./agent/AgentTerminal";
import OpencodeConsole from "./opencode/OpencodeConsole";
import ConfigMenu, { type ConfigTab } from "./theme/ConfigMenu";
import { syncThemeColor } from "./theme/theme";
import { useKeyboardInset } from "./useKeyboardInset";
import type { GitInfo } from "@/lib/git-info";

export type Variant = "agent" | "opencode";
/** Shift+Tab order. */
export const VARIANTS: Variant[] = ["agent", "opencode"];
/** Old key from when the skin choice was persisted; cleared on load. */
const LEGACY_STORAGE_KEY = "home-ui";
/** The agent skin is always where a visit starts. */
const DEFAULT_VARIANT: Variant = "agent";
/** Skin chosen this visit (not persisted, so every visit starts on agent). */
let sessionVariant: Variant | null = null;

export function isVariant(v: unknown): v is Variant {
  return VARIANTS.includes(v as Variant);
}

// Tiny external store: this visit's choice, else ?ui=, else the agent skin.
// The server snapshot comes from searchParams, so ?ui= is in the HTML.
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot(): Variant {
  if (sessionVariant) return sessionVariant;
  const fromUrl = new URLSearchParams(window.location.search).get("ui");
  return isVariant(fromUrl) ? fromUrl : DEFAULT_VARIANT;
}
function setVariant(next: Variant) {
  sessionVariant = next;
  const url = new URL(window.location.href);
  if (url.searchParams.has("ui")) {
    url.searchParams.delete("ui");
    window.history.replaceState(null, "", url);
  }
  listeners.forEach((l) => l());
}

/**
 * Switches the homepage between skins. Shift+Tab cycles, but only when
 * focus is on the page itself so it never hijacks keyboard navigation.
 */
export default function HomeVariant({
  initial,
  agent,
  opencode,
  articles,
  git,
}: {
  /** What the server rendered (from ?ui=); hydration starts here. */
  initial: Variant;
  agent: React.ReactNode;
  opencode: React.ReactNode;
  /** For the interactive prompt's "ls" / "open" commands. */
  articles: AgentArticle[];
  /** Deployment branch / PR / commit for the status lines. */
  git: GitInfo;
}) {
  const variant = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => initial,
  );

  const cycle = React.useCallback(() => {
    const current = getSnapshot();
    setVariant(VARIANTS[(VARIANTS.indexOf(current) + 1) % VARIANTS.length]!);
  }, []);

  useKeyboardInset();
  React.useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);
  // Safari's toolbar tint follows <meta name="theme-color">; match the
  // palette restored by the boot script.
  React.useEffect(() => syncThemeColor(), []);

  const [configTab, setConfigTab] = React.useState<ConfigTab | null>(null);
  const openConfig = React.useCallback(
    (tab: ConfigTab = "theme") => setConfigTab(tab),
    [],
  );

  // Cmd+, / Ctrl+, opens the theme menu, like an editor's settings shortcut.
  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "," && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setConfigTab("theme");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Tab" || !e.shiftKey) return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      e.preventDefault();
      cycle();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cycle]);

  return (
    <div
      data-variant={variant}
      className={variant === "opencode" ? "md:pr-[34ch] lg:pr-0" : undefined}
    >
      {variant === "agent" ? (
        <>
          {agent}
          <AgentConsole
            articles={articles}
            onCycle={cycle}
            onConfig={openConfig}
            git={git}
          />
        </>
      ) : (
        <>
          {opencode}
          <OpencodeConsole
            articles={articles}
            onCycle={cycle}
            onConfig={openConfig}
            git={git}
          />
        </>
      )}
      {configTab && (
        <ConfigMenu initialTab={configTab} onClose={() => setConfigTab(null)} />
      )}
    </div>
  );
}
