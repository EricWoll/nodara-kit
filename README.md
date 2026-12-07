# Native UI

React components built on what the browser already does: the native `<dialog>`, the Popover API, no portals and no z-index. This repository is the component library **and** its documentation site, a [Next.js](https://nextjs.org) (App Router) app written in TypeScript with Tailwind CSS v4.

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

| Variable                | Used for                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_BASE_PATH` | Host the site under a path, e.g. `/docs`. Set it for `next build`.                                                                 |
| `PROJECT_REGISTRY_URL`  | Where the registries are served, as the install commands say. Keep it equal to `REGISTRY_URL` when running `npm run registry:gen`. |
