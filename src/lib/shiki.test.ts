import { describe, expect, it } from "vitest";

import { getSingletonHighlighter } from "./shiki";

describe("getSingletonHighlighter", () => {
  it("is a singleton", () => {
    expect(getSingletonHighlighter()).toBe(getSingletonHighlighter());
  });

  it("highlights bash with the site theme", async () => {
    const h = await getSingletonHighlighter();
    expect(h.getLoadedLanguages()).toContain("bash");
    const html = h.codeToHtml("echo hi", {
      lang: "bash",
      theme: "catppuccin-macchiato",
    });
    expect(html).toContain("catppuccin-macchiato");
    expect(html).toContain("echo");
  });

  it("refuses grammars it does not carry (rehype-pretty-code then uses plain text)", async () => {
    const h = await getSingletonHighlighter();
    expect(() =>
      h.codeToHtml("fn main() {}", {
        lang: "rust",
        theme: "catppuccin-macchiato",
      }),
    ).toThrow();
  });
});
