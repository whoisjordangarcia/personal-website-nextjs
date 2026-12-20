import { describe, expect, it } from "vitest";

import manifest from "./manifest";

describe("manifest", () => {
  const m = manifest();

  it("names the site and uses the Catppuccin Mocha base colour", () => {
    expect(m.name).toContain("Jordan Garcia");
    expect(m.short_name).toBeTruthy();
    expect(m.theme_color).toBe("#1e1e2e");
    expect(m.background_color).toBe("#1e1e2e");
    expect(m.start_url).toBe("/");
  });

  it("has scalable and 192/512 PNG icons", () => {
    const sizes = m.icons?.map((i) => i.sizes);
    expect(sizes).toEqual(
      expect.arrayContaining(["any", "192x192", "512x512"]),
    );
  });
});
