/**
 * The import path: what comes before `components/`, `hooks/` or `lib/` in an import, `@/` in
 * `@/components/ui/dialog/dialog.components`. The files on this site are written with `@/`. The viewer can say what their
 * project uses, and the examples, and what the copy buttons copy, change to it. It is the alias in `tsconfig.json`
 * (`"@/*": ["./src/*"]`), not the folders the shadcn CLI puts files in: those are `aliases` in `components.json`.
 *
 * Only plain functions, with no React in them, so a Server Component (`Rich`, `CodeBlock`) can use `hasImportPath`. The
 * viewer's choice itself is in `use-import-path.ts`, which only a client component can import.
 */

export const DEFAULT_IMPORT_PATH = "@/";

/**
 * What is the import path in the text: the `@/` of an import into the library (`@/components/…`, `@/hooks/…`,
 * `@/lib/…`), the `@/` of the alias in `"@/*"` (tsconfig), and the key `"@"` of Vite's `resolve.alias`. In highlighted
 * markup a string is one token, so `"@"` can be followed by the end of its span before the colon.
 */
const IMPORT_PATH = /@\/(?=(?:components|hooks|lib)\/|\*)|"@"(?=(?:<\/span><span[^>]*>)?\s*:)/g;

/** Does the text have an import path in it that `withImportPath` would change? */
export const hasImportPath = (text: string) => text.search(IMPORT_PATH) !== -1;

/** The text with the viewer's import path where the files say `@/`. */
export function withImportPath(text: string, importPath: string): string {
  if (importPath === DEFAULT_IMPORT_PATH) return text;
  // A function, so that a `$` in the path is not read as a replacement pattern. The alias key has no closing slash.
  return text.replace(IMPORT_PATH, (found) => (found === '"@"' ? `"${importPath.slice(0, -1)}"` : importPath));
}

/** An import path is letters, digits and `@ ~ # _ - . /`, so it can't carry markup into the page or a space into an import. */
const VALID = /^[\w@~#.\-/]{1,40}$/;

/** What a viewer typed as the path to store, with its closing slash (`~` is `~/`), or `null` when it can't be one. */
export function normalizeImportPath(raw: string): string | null {
  const typed = raw.trim();
  if (!VALID.test(typed)) return null;
  return typed.endsWith("/") ? typed : `${typed}/`;
}
