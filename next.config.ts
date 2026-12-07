import type { NextConfig } from "next";

/**
 * Hosting under a path (`https://example.com/docs`): set `NEXT_PUBLIC_BASE_PATH=/docs` for `next build`. It is the
 * router's `basePath` and, through `BASE_PATH` in `src/site/config.ts`, the prefix of the demo iframes' addresses.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const config: NextConfig = {
  basePath,

  /**
   * How Replit reaches the dev server (`npm run dev`) and the production build (`npm run start`):
   * - port: the address of your Repl, with no port after it, is external port 80, and `.replit` sends that to local
   *   port 5000 (`[[ports]] localPort = 5000, externalPort = 80`). The scripts in package.json pass `-p 5000`, and
   *   Next stops, instead of taking another port, when it is busy.
   * - host: Replit's proxy comes in from outside, so listening on localhost only is not enough (`-H 0.0.0.0`).
   * - allowedDevOrigins: the dev server refuses requests for its internal assets from a host it hasn't been told
   *   about. A leading `*.` allows every subdomain.
   */
  allowedDevOrigins: ["*.replit.dev", "*.replit.app", "*.repl.co"],
};

export default config;
