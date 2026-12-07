import fs from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import { demos } from "@/demos/index.generated";

/**
 * Every demo, by id: the path under `demos/`, without `.demo.tsx` ("autocomplete/basic", "hooks/useBreakpoint/basic").
 * `demos/index.generated.ts` lists them, and `npm run extract-api` writes it (the build and the dev server run that
 * first). Each demo starts with "use client", so from here it is a client component: this file is for Server
 * Components, which draw it, and the browser downloads only the demos of the page it is on.
 */

/** The demo's component, or `undefined` when there is no such demo. */
export function getDemo(id: string): ComponentType | undefined {
  return Object.hasOwn(demos, id) ? demos[id] : undefined;
}

/** The demo ids that exist, for the routes that serve one on its own. */
export const demoIds = Object.keys(demos);

/** Which file of a demo: the demo, a snippet, or the React version of either (`<id>.react.snippet.tsx`). */
export type DemoFile = "demo" | "snippet" | "react";

/** The path of a demo's file, from `src/`: what the code block's header shows. */
export const demoPath = (id: string, kind: DemoFile) => `demos/${id}.${kind === "react" ? "react.snippet" : kind}.tsx`;

/**
 * The text of `demos/<id>.demo.tsx`, or `.snippet.tsx` for a snippet: what the Code tab shows. It is the file the demo
 * runs from, read when the page is built, so what is shown can't drift from what runs. A missing file stops the build.
 */
export async function demoSource(id: string, kind: DemoFile): Promise<string> {
  const file = path.join(process.cwd(), "src", demoPath(id, kind));
  try {
    return await fs.readFile(file, "utf8");
  } catch (error) {
    throw new Error(`No ${kind} file for "${id}". Create ${path.relative(process.cwd(), file)}.`, { cause: error });
  }
}
