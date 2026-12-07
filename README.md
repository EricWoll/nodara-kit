# Native UI

React components built on what the browser already does: the native `<dialog>`, the Popover API, no portals and no z-index. They work in any React app, with React Router or with Next.js. This repository is the component library **and** its documentation site, a [Next.js](https://nextjs.org) (App Router) app written in TypeScript with Tailwind CSS v4.

The docs are written once for both. Where React and Next.js differ (how the route is read, what the router's `Link` is called, the alias setup, the client boundary) the example has a tab for each, and the reader's choice is kept in their browser.

Every page of the site is prerendered: live demos, the exact source behind each one, and an API reference generated from the library's own JSDoc.

## Run it

```bash
npm install
npm run dev      # http://localhost:5000
npm run build    # production build
npm run start    # serve the build on port 5000
npm run typecheck
```

Port 5000 is where Replit expects a server (`.replit` maps it to port 80). Elsewhere, pick another with `npm run dev -- -p 3000`.

`predev` and `prebuild` regenerate what the site reads from the code (see below). `prebuild` also rebuilds the shadcn registries with `npx shadcn@latest`, so a full `npm run build` needs network access.

## Layout

| Path                                        | What is in it                                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui`, `src/hooks`, `src/lib` | The library. Each file that needs the browser starts with `"use client"`. This is what the registries publish.      |
| `src/app`                                   | The routes. `(docs)/` has the page frame (sidebar, header, search); `embed/` serves one demo bare, for the iframes. |
| `src/content`                               | What the pages say: `docs/*.ts` is written by hand, `api.generated/` and `registry.generated.json` are generated.   |
| `src/demos`                                 | One `*.demo.tsx` per live demo, and `*.snippet.tsx` for code that is shown but not run.                             |
| `src/site`                                  | The site's own components, the skin (`site/skin/*.css`) and the syntax highlighter.                                 |
| `src/scripts`                               | `extract-api.mjs` and `registry.mjs`, the generators.                                                               |
| `registries`, `public/<registry>`           | The shadcn registries and their built output.                                                                       |

### Routes

| URL                                                                  | File                                                       |
| -------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/`, `/guide`                                                        | `src/app/(docs)/page.tsx`, `src/app/(docs)/guide/page.tsx` |
| `/components`, `/hooks`, `/tools`, `/state`, `/contexts`, `/engines` | `src/app/(docs)/[kind]/page.tsx`                           |
| `/components/dialog`, `/hooks/useDrag`, …                            | `src/app/(docs)/[kind]/[slug]/page.tsx`                    |
| `/embed/<demo id>`                                                   | `src/app/embed/[...id]/page.tsx`                           |

Both dynamic routes use `generateStaticParams` with `dynamicParams = false`: a page that isn't written is a 404, and nothing is drawn for it.

## How a page is made

A page is **server-rendered at build time**. The server reads the demo's file, highlights it with [shiki](https://shiki.style), loads the props tables for the page's parts, and sends HTML. The browser downloads no highlighter. The demos are client components, and a page's JS is the demos on it.

- **Adding a demo.** Create `src/demos/<id>.demo.tsx` (start with `"use client"`, default-export a component), then add a section with that `id` to the page's file in `src/content/docs/`. `npm run extract-api` (run by `dev` and `build`) adds it to `src/demos/index.generated.ts`.
- **Adding a page.** Write it in `src/content/docs/` and list it in `src/content/index.ts`. A file gets a page of its own when it starts with `// @docs-page`; otherwise it is shown on the page of the item it belongs to (`src/content/pages.ts`).
- **Props tables** come from the JSDoc of the library files. Change the comment, and the table follows.

## Configuration

Settings are in `.env` (Next.js reads it for `next dev` and `next build`; `src/scripts/env.mjs` reads it, by the same rules, for the registry scripts). Put your own values in `.env.local`, which is not committed. A variable set in the shell wins over both.

| Variable                | Used for                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PROJECT_REGISTRY_URL`  | **Where the registries are served**, such as `https://registry.example.com`, with no trailing slash. It is the address in every `shadcn add` command, URL and `components.json` entry in the docs, and `npm run registry:gen` writes it into the registry files for the items that need other items. Change it, then run `npm run build`: the docs and the registry files (`registries/`, `public/`) follow, and there is nowhere else to edit. `npm run dev` shows the new address in the docs after a restart; the files in `public/` are only rebuilt by `npm run build`. `REGISTRY_URL` is read too, for older setups. |
| `PROJECT_REGISTRY_NAME` | **The name a project registers the library under** in `components.json`: the `@challenges` of `shadcn add @challenges/components/dialog`. Letters, digits, `-` and `_`; default `challenges`. The docs' commands and examples say it, and `npm run registry:gen` writes it into the registry files. A visitor can type another name (see below).                                                                                                                                                                                                                                                                           |
| `NEXT_PUBLIC_BASE_PATH` | Optional. Host the site under a path, e.g. `/docs`. It is Next.js's `basePath`: it moves the site's own pages and the demo iframes. It does not change the registry address. Set it for `next build`.                                                                                                                                                                                                                                                                                                                                                                                                                      |

The two registry settings in `.env` are what the site says. Two things on the site are **the visitor's** to change, from the **Setup** button in the header (and the fields in the Guide):

- the **import path**: what their imports start with, `@/` in `@/components/ui/dialog/dialog.components`;
- the **registry name**: the key they gave the library in their own `components.json`, so `@challenges/components/dialog` becomes `@their-name/components/dialog` everywhere it is shown or copied.

The registry **address** is not the visitor's: it is where the registry files are, so it is the same in every command and URL.

Both are kept in the visitor's browser (`localStorage`, keys `import-path` and `registry-name`) and change nothing in the build. Typing the site's own value, or **Reset**, forgets the choice, so a later change in `.env` shows.

**The first part of the Guide is pinned to `.env`.** The "This site's registry" block (`pinned` in `src/app/(docs)/guide/page.tsx`) always shows the address and name from `.env`, on screen and in what Copy copies, whatever the visitor has set. From the setup fields on, and on every other page, what is shown is the visitor's.

### Where the visitor's setup is applied

`src/site/import-path.ts` has the rule for the import path: `@/` before `components/`, `hooks/` or `lib/`, the `"@/*"` alias in a `tsconfig.json` example, and the `"@"` key of Vite's `resolve.alias`. `src/site/registry-name.ts` has the rule for the name: the site's `@challenges` where it is not the start of a longer name. `src/site/setup.ts` puts both in. They are applied by `CodeBlock` (code that has either in it is drawn by a small client component, so the rest of the page ships no extra JavaScript), by `Rich` (a `code` span in a sentence), by the install command boxes, and by `CopyButton`, so what is pasted matches what is shown. `pinned` on `CodeBlock`, `Rich` and `CopyButton` turns it off.

### React and Next.js tabs

`FrameworkTabs` (`src/site/framework.tsx`) shows one of two server-rendered panels, and every pair on the page follows the same choice. A demo that has a router in it takes a `react: true` in its section and a second file, `src/demos/<id>.react.snippet.tsx`, with the React Router version. The demo file itself is what runs on this site, so it is the Next.js one. The React ones are type-checked by `npm run typecheck` (`tsconfig.snippets.json`; `react-router` is a dev dependency for that) and are left out of `next build`, so a build never needs `react-router`.
