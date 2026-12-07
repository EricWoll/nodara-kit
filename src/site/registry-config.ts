// Where the library's registries are and what they are called. Read on the server, where the pages are drawn (at build
// time for the static ones), so nothing here is for a client component: `PROJECT_REGISTRY_URL` is not a NEXT_PUBLIC_
// variable and a browser bundle would see it empty. The scripts in src/scripts/env.mjs read the same variables.

import { DEFAULT_REGISTRY_NAME } from "@/site/registry-name";

/**
 * What a project registers the library as in `components.json`: `shadcn add @challenges/components/dialog`. It is
 * PROJECT_REGISTRY_NAME in `.env`, published by `next.config.ts`, and it is what the pages say; a viewer can see and copy
 * their own instead (`site/registry-name.ts`).
 */
export const REGISTRY_NAME = DEFAULT_REGISTRY_NAME;

function registryBase(): string {
  const raw = (process.env.PROJECT_REGISTRY_URL || process.env.REGISTRY_URL || "").trim();
  // Same fallback as the scripts: the server that `npm run dev` and `npm run start` run.
  if (!raw) return "http://localhost:5000";
  try {
    const { protocol } = new URL(raw);
    if (protocol !== "http:" && protocol !== "https:") throw new Error("not http(s)");
  } catch {
    throw new Error(`PROJECT_REGISTRY_URL must be a full address, such as https://registry.example.com. It is "${raw}".`);
  }
  return raw.replace(/\/+$/, "");
}

/**
 * Where the output of `npm run registry:build` is served, from `PROJECT_REGISTRY_URL` in `.env`: `<base>/components/accordion.json`
 * is the Accordion. Every command, URL and `components.json` entry in the docs is made from it, and `npm run registry:gen`
 * reads the same variable for the items that need other items, so the two can't say different things.
 */
export const REGISTRY_BASE = registryBase();
