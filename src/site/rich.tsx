import { Fragment } from "react";
import { hasSetup } from "@/site/setup";
import { SetupText } from "@/site/setup-html";

/**
 * Plain strings with `code` spans. Content stays serialisable and easy to
 * write; nothing here needs MDX. A span that has an import in it, is the `@/` alias itself, or names the registry
 * (`@challenges/…`) shows the viewer's import path and registry name (see `site/setup.ts`).
 * With `pinned` it shows what the site's `.env` says and ignores the viewer's choices: for the part of the Guide that
 * says what the site's own registry is.
 */
export function Rich({ text, pinned = false }: { text: string; pinned?: boolean }) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={i}>{pinned ? part.slice(1, -1) : inCode(part.slice(1, -1))}</code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

const inCode = (code: string) => (code === "@/" || hasSetup(code) ? <SetupText text={code} /> : code);
