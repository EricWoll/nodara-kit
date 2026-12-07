"use client";

import { useMemo } from "react";
import { HighlightedHtml } from "@/site/highlighted-html";
import { DEFAULT_IMPORT_PATH } from "@/site/import-path";
import { withSetup } from "@/site/setup";
import { useSetup } from "@/site/use-setup";

/**
 * Highlighted code with the viewer's import path and registry name in it. The server highlights once, with `@/` and the
 * site's name; the markup keeps each of those in one piece (`"@/components/ui/dialog/dialog.components"` and
 * `@challenges/components/dialog` are one token each), so the change is a plain text replacement, and both are made
 * safe to put in markup by their `normalize` functions.
 */
export function SetupHtml({ html, className }: { html: string; className?: string }) {
  const { importPath, registryName } = useSetup();
  const changed = useMemo(() => withSetup(html, { importPath, registryName }), [html, importPath, registryName]);
  return <HighlightedHtml html={changed} className={className} />;
}

/**
 * Text with the import path or the registry name in it, as the viewer's project writes it: for a `code` span in a
 * sentence. `@/` alone is the import path.
 */
export function SetupText({ text }: { text: string }) {
  const setup = useSetup();
  return text === DEFAULT_IMPORT_PATH ? setup.importPath : withSetup(text, setup);
}
