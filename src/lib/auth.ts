
import { betterAuth } from "better-auth";
import { Pool } from "pg";

export const auth = betterAuth({
  appName: "Veri-Mark",

  database: new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  }),

  emailAndPassword: {
    enabled: true,
  },
});
