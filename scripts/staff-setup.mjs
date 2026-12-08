// Creates or updates a staff account for the admin sign-in. Writes STAFF_USERS and
// SESSION_SECRET into .env.local (gitignored). Passwords are stored only as scrypt
// hashes. This stands in for the staff_user table until Postgres is connected.
//
//   npm run staff:setup -- --email you@example.com --name "Your Name" --role manager
//
// Options:
//   --email     required
//   --name      display name (default: the part of the email before @)
//   --role      manager | account | catalog | order (default: manager)
//   --password  choose a password (default: a random one, printed once)
//   --only      remove every other staff account
//   --quiet     do not print the password
//   --show-env  also print the values to paste into Vercel
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith("--")) continue;
  const next = argv[i + 1];
  args[argv[i].slice(2)] = next && !next.startsWith("--") ? next : true;
}

const ROLES = ["manager", "account", "catalog", "order"];
const email = typeof args.email === "string" ? args.email.trim() : "";
const role = typeof args.role === "string" ? args.role : "manager";
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !ROLES.includes(role)) {
  console.error('Usage: npm run staff:setup -- --email you@example.com [--name "Your Name"] [--role manager|account|catalog|order]');
  process.exit(1);
}
const name = typeof args.name === "string" ? args.name : email.split("@")[0];
const generated = typeof args.password !== "string";
const password = generated ? randomBytes(12).toString("base64url") : args.password;
if (password.length < 10) {
  console.error("Use a password of at least 10 characters.");
  process.exit(1);
}

// Keep these parameters in sync with src/lib/auth/staff.ts.
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
const stored = `scrypt.${salt.toString("base64url")}.${hash.toString("base64url")}`;

const FILE = ".env.local";
const lines = existsSync(FILE) ? readFileSync(FILE, "utf8").split(/\r?\n/) : [];
const valueOf = (key) => {
  const line = lines.find((l) => l.startsWith(`${key}=`));
  if (!line) return undefined;
  const v = line.slice(key.length + 1).trim();
  return v.startsWith("'") && v.endsWith("'") ? v.slice(1, -1) : v;
};

let users = [];
if (!args.only) {
  try {
    users = JSON.parse(valueOf("STAFF_USERS") ?? "[]");
  } catch {
    users = [];
  }
}
users = users.filter((u) => u.email.toLowerCase() !== email.toLowerCase());
users.push({ email, name, role, hash: stored });

const existingSecret = valueOf("SESSION_SECRET");
const secret = existingSecret && existingSecret.length >= 32 ? existingSecret : randomBytes(48).toString("base64url");

const usersJson = JSON.stringify(users).replace(/'/g, "\\u0027");
const kept = lines.filter((l) => !l.startsWith("STAFF_USERS=") && !l.startsWith("SESSION_SECRET=") && l.trim() !== "");
writeFileSync(FILE, [...kept, `SESSION_SECRET=${secret}`, `STAFF_USERS='${usersJson}'`, ""].join("\n"));

console.log(`\nStaff account saved to ${FILE}`);
console.log(`  email: ${email}`);
console.log(`  name:  ${name}`);
console.log(`  role:  ${role}`);
if (!args.quiet) console.log(`  password: ${password}${generated ? "   (random, shown once; change it by running this again)" : ""}`);
console.log(`  staff accounts in total: ${users.length}`);
console.log("\nRestart the dev server if it is running, then sign in at http://admin.localhost:3000.");
console.log("For the hosted site, add SESSION_SECRET, STAFF_USERS and ADMIN_HOST in Vercel > Settings > Environment Variables.");
if (args["show-env"]) {
  console.log(`\nSESSION_SECRET=${secret}`);
  console.log(`STAFF_USERS=${usersJson}`);
}
