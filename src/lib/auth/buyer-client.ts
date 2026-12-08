"use client";

import { createAuthClient } from "better-auth/react";

// Browser side of buyer sign-in. Used for the OAuth redirect; email sign-in and
// registration go through server actions in app/(site)/auth-actions.ts.
export const authClient = createAuthClient();
