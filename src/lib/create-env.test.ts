import { describe, it, expect, vi } from "vitest";
import { z } from "zod";
import { createEnv } from "./create-env";

const server = { DATABASE_URL: z.string().url() };
const client = { NEXT_PUBLIC_ID: z.string().optional() };

describe("createEnv", () => {
  it("validates and returns typed values on the server", () => {
    const env = createEnv({
      server,
      client,
      isServer: true,
      runtimeEnv: { DATABASE_URL: "file:local.db", NEXT_PUBLIC_ID: "x" },
    });
    expect(env.DATABASE_URL).toBe("file:local.db");
    expect(env.NEXT_PUBLIC_ID).toBe("x");
  });

  it("throws on invalid values", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() =>
      createEnv({
        server,
        client,
        isServer: true,
        runtimeEnv: { DATABASE_URL: "not a url" },
      }),
    ).toThrow("Invalid environment variables");
    spy.mockRestore();
  });

  it("treats empty strings as unset", () => {
    const env = createEnv({
      server,
      client,
      isServer: true,
      runtimeEnv: { DATABASE_URL: "file:local.db", NEXT_PUBLIC_ID: "" },
    });
    expect(env.NEXT_PUBLIC_ID).toBeUndefined();
  });

  it("skips validation when asked", () => {
    const env = createEnv({
      server,
      client,
      isServer: true,
      skipValidation: true,
      runtimeEnv: { DATABASE_URL: "nope" },
    });
    expect(env.DATABASE_URL).toBe("nope");
  });

  it("only validates client vars on the client and blocks server vars", () => {
    const env = createEnv({
      server,
      client,
      isServer: false,
      runtimeEnv: { NEXT_PUBLIC_ID: "x" },
    });
    expect(env.NEXT_PUBLIC_ID).toBe("x");
    expect(() => env.DATABASE_URL).toThrow(/server-side env var/);
  });

  it("rejects client vars without the NEXT_PUBLIC_ prefix", () => {
    expect(() =>
      createEnv({
        server,
        client: { SECRET: z.string() },
        runtimeEnv: {},
      }),
    ).toThrow(/NEXT_PUBLIC_/);
  });
});
