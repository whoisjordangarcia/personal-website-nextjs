/**
 * Stand-in for the `shiki` entry point, aliased in vite.config.ts.
 *
 * rehype-pretty-code imports `getSingletonHighlighter` from "shiki", whose full
 * bundle ships every grammar (~2 MB gzipped) and the Oniguruma WASM; that pushes
 * the Worker past the free plan's 3 MB limit. This highlighter carries only
 * the theme and grammars the articles use, on the JavaScript regex engine.
 * Add a grammar here when an article uses a new language; unknown languages
 * fall back to plain text.
 */
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "shiki/langs/bash.mjs";
import catppuccinMacchiato from "shiki/themes/catppuccin-macchiato.mjs";

let highlighter: Promise<HighlighterCore> | undefined;

export function getSingletonHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [catppuccinMacchiato],
    langs: [bash],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}
