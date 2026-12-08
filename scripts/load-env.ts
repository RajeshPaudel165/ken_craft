// Loaded first by scripts so .env.local is read before the database client starts.
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });
