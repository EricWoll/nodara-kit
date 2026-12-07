// Loads `.env` for the scripts the way `next dev` and `next build` do, so the registry address that the docs show and the
// one the registry files are written with come from the same place: PROJECT_REGISTRY_URL in `.env`.
//
// Priority (the first one that has the variable wins): the shell, `.env.$(NODE_ENV).local`, `.env.local`,
// `.env.$(NODE_ENV)`, `.env`. `@next/env` is Next's own loader and comes with `next`.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export function loadEnv(dir = process.cwd()) {
  try {
    const { loadEnvConfig } = require("@next/env");
    loadEnvConfig(dir, process.env.NODE_ENV === "development", { info() {}, error: console.error });
    return;
  } catch (error) {
    if (error?.code !== "MODULE_NOT_FOUND") throw error;
  }
  // `next` is not installed: the two files that matter, in the same order. `loadEnvFile` never overwrites a variable that is set.
  for (const name of [".env.local", ".env"]) {
    const file = path.join(dir, name);
    if (fs.existsSync(file)) process.loadEnvFile(file);
  }
}

/** Where the registries are served: a URL with no trailing slash, or the local server when nothing is set. */
export function registryUrl() {
  const raw = (process.env.PROJECT_REGISTRY_URL || process.env.REGISTRY_URL || "").trim();
  if (!raw) {
    console.warn("registry: PROJECT_REGISTRY_URL is not set (see .env). Using http://localhost:5000.");
    return "http://localhost:5000";
  }
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("not http(s)");
  } catch {
    throw new Error(`PROJECT_REGISTRY_URL must be a full address, such as https://registry.example.com. It is "${raw}".`);
  }
  return raw.replace(/\/+$/, "");
}

/** The name the library is registered under in a project's `components.json`: PROJECT_REGISTRY_NAME, as in `next.config.ts`. */
export function registryName() {
  const name = (process.env.PROJECT_REGISTRY_NAME || "challenges").trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9][\w-]{0,38}$/.test(name)) {
    throw new Error(`PROJECT_REGISTRY_NAME must be letters, digits, - and _, such as challenges or acme-ui. It is "${name}".`);
  }
  return name;
}
