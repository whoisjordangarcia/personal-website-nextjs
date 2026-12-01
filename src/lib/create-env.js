/**
 * In-house replacement for @t3-oss/env-nextjs's createEnv (the only thing
 * we used from it): validate env vars with zod at startup, keep server vars
 * off the client, and treat empty strings as unset.
 *
 * Plain JS (with JSDoc types) because next.config.js imports src/env.js.
 */
import { z } from "zod";

/**
 * @template {z.ZodRawShape} S
 * @template {z.ZodRawShape} C
 * @param {{
 *   server: S;
 *   client: C;
 *   runtimeEnv: Record<string, string | undefined>;
 *   skipValidation?: boolean;
 *   isServer?: boolean;
 * }} opts
 * @returns {z.infer<z.ZodObject<S>> & z.infer<z.ZodObject<C>>}
 */
export function createEnv({
  server,
  client,
  runtimeEnv,
  skipValidation = false,
  isServer = typeof window === "undefined",
}) {
  for (const key of Object.keys(client)) {
    if (!key.startsWith("NEXT_PUBLIC_")) {
      throw new Error(`❌ Client env var ${key} must start with NEXT_PUBLIC_`);
    }
  }

  /** @type {Record<string, string | undefined>} */
  const values = {};
  for (const [key, value] of Object.entries(runtimeEnv)) {
    values[key] = value === "" ? undefined : value;
  }

  /** @type {Record<string, unknown>} */
  let data = values;
  if (!skipValidation) {
    // The client bundle never sees server vars, so only validate what exists there.
    const schema = isServer
      ? z.object({ ...server, ...client })
      : z.object(client);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      console.error(
        "❌ Invalid environment variables:\n" + z.prettifyError(parsed.error),
      );
      throw new Error("Invalid environment variables");
    }
    data = parsed.data;
  }

  return /** @type {any} */ (
    new Proxy(data, {
      get(target, prop) {
        if (
          !isServer &&
          typeof prop === "string" &&
          Object.prototype.hasOwnProperty.call(server, prop)
        ) {
          throw new Error(
            `❌ Attempted to access server-side env var ${prop} on the client`,
          );
        }
        return Reflect.get(target, prop);
      },
    })
  );
}
