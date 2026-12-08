// Buyer sign-in with Better Auth. Server only.
//
// Users, sessions and linked OAuth accounts are stored in Postgres (auth_* tables in
// src/db/schema.ts). Staff keep their own sign-in (lib/auth/staff.ts) for now.
//
// Env: BETTER_AUTH_SECRET (32+ random characters), BETTER_AUTH_URL (the site's public
// URL), and GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET to turn on "Continue with Google".
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { authAccount, authSession, authUser, authVerification } from "@/db/schema";

import { googleEnabled } from "./providers";

export const auth = betterAuth({
  appName: "KenCraft",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: authUser, session: authSession, account: authAccount, verification: authVerification },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    // Turn on once Resend is connected and sendVerificationEmail is set.
    requireEmailVerification: false,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: "select_account",
        },
      }
    : {},
  account: {
    // A buyer who registered with email can later use Google with the same verified address.
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },
  // In-memory limits are per server instance. Move to "database" or Redis before launch.
  rateLimit: { enabled: true },
  // Must stay last: lets server actions set the session cookie.
  plugins: [nextCookies()],
});
