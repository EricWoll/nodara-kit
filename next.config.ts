import type { NextConfig } from 'next';

// `.env` is already loaded here (Next reads it before this file). PROJECT_REGISTRY_URL is the registry address in every
// command and URL of the docs: see `.env`, and src/site/registry-config.ts.
if (!process.env.PROJECT_REGISTRY_URL && !process.env.REGISTRY_URL) {
    console.warn(
        'PROJECT_REGISTRY_URL is not set (see .env): the docs will show http://localhost:5000 as the registry address.',
    );
}

/**
 * The registry's name, `@challenges` in `shadcn add @challenges/components/dialog`: PROJECT_REGISTRY_NAME in `.env`. It is
 * published as NEXT_PUBLIC_REGISTRY_NAME so the browser knows what the pages say, and can put the viewer's in its place
 * (`src/site/registry-name.ts`). The same rule as src/scripts/env.mjs, which the registry files are written by.
 */
const registryName = (process.env.PROJECT_REGISTRY_NAME || 'challenges')
    .trim()
    .replace(/^@/, '');
if (!/^[A-Za-z0-9][\w-]{0,38}$/.test(registryName)) {
    throw new Error(
        `PROJECT_REGISTRY_NAME must be letters, digits, - and _, such as challenges or acme-ui. It is "${registryName}".`,
    );
}

/**
 * Hosting under a path (`https://example.com/docs`): set `NEXT_PUBLIC_BASE_PATH=/docs` for `next build`. It is the
 * router's `basePath` and, through `BASE_PATH` in `src/site/config.ts`, the prefix of the demo iframes' addresses.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const config: NextConfig = {
    basePath,
    env: { NEXT_PUBLIC_REGISTRY_NAME: registryName },

    /**
     * How Replit reaches the dev server (`npm run dev`) and the production build (`npm run start`):
     * - port: the address of your Repl, with no port after it, is external port 80, and `.replit` sends that to local
     *   port 5000 (`[[ports]] localPort = 5000, externalPort = 80`). The scripts in package.json pass `-p 5000`, and
     *   Next stops, instead of taking another port, when it is busy.
     * - host: Replit's proxy comes in from outside, so listening on localhost only is not enough (`-H 0.0.0.0`).
     * - allowedDevOrigins: the dev server refuses requests for its internal assets from a host it hasn't been told
     *   about. A leading `*.` allows every subdomain.
     */
    allowedDevOrigins: ['*.replit.dev', '*.replit.app', '*.repl.co'],
};

export default config;
