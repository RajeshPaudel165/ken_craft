// Lets Node run the project's TypeScript: the "@/" alias and imports without extensions.
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = new URL("../src/", import.meta.url);
const pick = (path) => [path, `${path}.ts`, `${path}/index.ts`].find((f) => existsSync(f) && statSync(f).isFile());

registerHooks({
  resolve(specifier, context, next) {
    let base;
    if (specifier.startsWith("@/")) base = fileURLToPath(new URL(specifier.slice(2), src));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith(src.href)) base = fileURLToPath(new URL(specifier, context.parentURL));
    else if (specifier === "next/server") return next("next/server.js", context);
    const found = base && pick(base);
    return found ? { url: pathToFileURL(found).href, shortCircuit: true } : next(specifier, context);
  },
});
