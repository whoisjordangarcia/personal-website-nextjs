import { type Config } from "drizzle-kit";

import { env } from "@/env";

export default {
  schema: "./src/server/db/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: env.DATABASE_URL ?? "file:local.db",
  },
  tablesFilter: ["personal-website-nextjs_*"],
} satisfies Config;
