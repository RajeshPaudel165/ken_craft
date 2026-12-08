import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/buyer-auth";

// Better Auth's endpoints: OAuth redirects and callbacks, session, sign-out.
export const { GET, POST } = toNextJsHandler(auth);
