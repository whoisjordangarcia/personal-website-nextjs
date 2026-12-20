import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";

import { env } from "@/env";
import * as schema from "./schema";

type Db = LibSQLDatabase<typeof schema> & { $client: Client };

/**
 * Cache the database connection across HMR updates in development and across
 * requests in a Worker isolate.
 */
const globalForDb = globalThis as unknown as { db: Db | undefined };

/**
 * The database, opened on first use. Throws (fails closed) when DATABASE_URL
 * is unset instead of silently running without one. On Workers @libsql/client
 * resolves to its web client, which accepts libsql://, https:// and wss://.
 */
export function getDb(): Db {
  if (globalForDb.db) return globalForDb.db;
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  globalForDb.db = drizzle(createClient({ url: env.DATABASE_URL }), {
    schema,
  });
  return globalForDb.db;
}
