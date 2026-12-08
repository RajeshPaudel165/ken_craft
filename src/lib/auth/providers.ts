// Which OAuth providers are configured. Kept apart from buyer-auth.ts so pages can
// check it without loading the database client.
export const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
