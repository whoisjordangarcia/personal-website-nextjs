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
        runtimeEnv: { DATABASE_URL: "not a url", NEXT_PUBLIC_ID: undefined },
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
      runtimeEnv: { DATABASE_URL: "nope", NEXT_PUBLIC_ID: undefined },
    });
    expect(env.DATABASE_URL).toBe("nope");
  });

  it("only validates client vars on the client and blocks server vars", () => {
    const env = createEnv({
      server,
      client,
      isServer: false,
      runtimeEnv: { DATABASE_URL: undefined, NEXT_PUBLIC_ID: "x" },
    });
    expect(env.NEXT_PUBLIC_ID).toBe("x");
    expect(() => env.DATABASE_URL).toThrow(/server-side env var/);
  });

  it("rejects client vars without the NEXT_PUBLIC_ prefix", () => {
    expect(() =>
      createEnv({
        server,
        client: { SECRET: z.string() },
        runtimeEnv: { DATABASE_URL: undefined, SECRET: undefined },
      }),
    ).toThrow(/NEXT_PUBLIC_/);
  });

  it("is read-only at runtime, not just in types", () => {
    const env = createEnv({
      server,
      client,
      isServer: true,
      runtimeEnv: { DATABASE_URL: "file:local.db", NEXT_PUBLIC_ID: undefined },
    });
    expect(() => {
      (env as Record<string, unknown>).DATABASE_URL = "x";
    }).toThrow(/read-only/);
    expect(env.DATABASE_URL).toBe("file:local.db");
  });

  it("applies schema defaults", () => {
    const env = createEnv({
      server: {
        NODE_ENV: z.enum(["development", "production"]).default("development"),
      },
      client: {},
      isServer: true,
      runtimeEnv: { NODE_ENV: undefined },
    });
    expect(env.NODE_ENV).toBe("development");
  });

  it("still blocks server vars on the client when validation is skipped", () => {
    const env = createEnv({
      server,
      client,
      isServer: false,
      skipValidation: true,
      runtimeEnv: { DATABASE_URL: undefined, NEXT_PUBLIC_ID: "x" },
    });
    expect(env.NEXT_PUBLIC_ID).toBe("x");
    expect(() => env.DATABASE_URL).toThrow(/server-side env var/);
  });

  it("doesn't throw for symbol or framework probe keys on the client", () => {
    const env = createEnv({
      server,
      client,
      isServer: false,
      runtimeEnv: { DATABASE_URL: undefined, NEXT_PUBLIC_ID: "x" },
    });
    // oxlint-disable-next-line typescript/no-base-to-string -- stringifying is the probe under test
    expect(() => String(env)).not.toThrow();
    expect((env as Record<string, unknown>).__esModule).toBeUndefined();
  });

  it("types runtimeEnv strictly: every schema key must be listed", () => {
    createEnv({
      server,
      client,
      isServer: true,
      skipValidation: true,
      // @ts-expect-error NEXT_PUBLIC_ID is missing from runtimeEnv
      runtimeEnv: { DATABASE_URL: "x" },
    });
  });
});
