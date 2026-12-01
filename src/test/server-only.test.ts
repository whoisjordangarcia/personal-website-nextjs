import { describe, it, expect } from "vitest";

describe("server-only in tests", () => {
  it("resolves without the npm package", async () => {
    await expect(import("server-only")).resolves.toBeDefined();
  });
});
