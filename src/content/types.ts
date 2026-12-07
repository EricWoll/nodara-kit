import type { IconName } from "@/site/icons";

/** One live demo. `id` is the path of a file in `demos/`, without `.demo.tsx`. */
export interface DemoSpec {
  /** For a component, `<slug>/<name>`. For a hook, tool or context, `<kind>/<name>/<section>`, e.g. `hooks/useDrag/basic`. */
  id: string;
  title: string;
  /** Plain text. `code` spans are allowed. */
  text: string;
  /** Props this demo exists to show. Each one links to its documentation. */
  uses?: string[];
  /** Run in an iframe, so media queries see the frame's width, not the page's. */
  frame?: { height: number };
  /**
   * Code only, for what has nothing to look at: a tool, a context, a snippet to
   * copy. The file is `demos/<id>.snippet.tsx`. It is part of the project, so
   * the type checker reads it and it can't drift from the API.
   */
  code?: true;
  /**
   * The code differs between React and Next.js, in how the router's link is used or how the route is read. The file
   * above is the Next.js version (it is what runs on this site, which is a Next.js app); `demos/<id>.react.snippet.tsx` is
   * the React one, with React Router. Both are part of the project, so the type checker reads them.
   */
  react?: true;
}

export interface PartSpec {
  /** The exported component or hook, e.g. `AutocompleteInput`. */
  name: string;
  /** Prop interfaces to merge, in `content/api.generated/`. For a function, its options. */
  interfaces: string[];
  /** A function's signature, shown above its description. */
  signature?: string;
  /** Interfaces that describe what a function returns, shown as a second list. */
  returns?: string[];
}

/** What a page documents. Each has its own group in the sidebar. */
export type DocKind =
  | "component"
  | "hook"
  | "tool"
  | "state"
  | "context"
  | "engine";

export interface ComponentDoc {
  /** @default "component" */
  kind?: DocKind;
  slug: string;
  name: string;
  icon: IconName;
  /** One line, shown in lists and search. */
  tagline: string;
  /** Paragraphs under the title. */
  intro: string[];
  /** Source file, relative to the project, for "copy path". */
  file: string;
  importNames: string[];
  /** The import lines, when `import { names } from file` is not what they are: a default export, or several files. */
  importLine?: string;
  parts: PartSpec[];
  /** The use cases, each with a live demo and its code. */
  sections: DemoSpec[];
  keyboard?: [keys: string, does: string][];
  notes?: string[];
  related?: string[];
  /**
   * Written by `pages.ts`, never by hand: the pages of files that don't start with `// @docs-page`. A page is a file's
   * own only when the file asks for one, so the rest are shown on the page of the item they belong to, each under
   * its own heading, with its demos and its API.
   */
  folded?: ComponentDoc[];
}
