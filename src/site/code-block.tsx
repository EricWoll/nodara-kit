import { cn } from "@/lib/tools/cn.tools";
import { CopyButton } from "@/site/copy-button";
import { highlight, type CodeLang } from "@/site/highlight";
import { HighlightedHtml } from "@/site/highlighted-html";
import { hasSetup } from "@/site/setup";
import { SetupHtml } from "@/site/setup-html";

export type { CodeLang };

/**
 * Code with its colours, highlighted on the server. Code that imports from the library, or names its registry, is
 * drawn by a client component, so that the viewer's import path and registry name (the header's "Setup") can be put in
 * it; the rest is plain server markup and adds nothing to the page's JavaScript.
 */
export async function Highlighted({
  code,
  lang = "ts",
  className,
  pinned = false,
}: {
  code: string;
  lang?: CodeLang;
  className?: string;
  /** Show the code as written, with the site's registry name and no choice of the viewer's. */
  pinned?: boolean;
}) {
  const html = await highlight(code, lang);
  return !pinned && hasSetup(code) ? <SetupHtml html={html} className={className} /> : <HighlightedHtml html={html} className={className} />;
}

/** Highlighted code in a frame with the file's name and a copy button. */
export async function CodeBlock({
  code,
  lang = "tsx",
  file,
  className,
  bare = false,
  pinned = false,
}: {
  code: string;
  lang?: CodeLang;
  /** Shown in the header. */
  file?: string;
  className?: string;
  /** No border or header frame, for when it sits inside another frame. */
  bare?: boolean;
  /**
   * The code as written, for what the site's `.env` says (its registry's name and address): the viewer's import path and
   * registry name are not put in, on screen or in what Copy copies.
   */
  pinned?: boolean;
}) {
  return (
    <div className={cn("code bg-white", !bare && "overflow-hidden rounded-md border border-rule", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-rule px-3 py-1">
        <span className="truncate font-mono text-xs text-quiet">{file ?? lang}</span>
        <CopyButton text={code} pinned={pinned} />
      </div>
      <Highlighted code={code} lang={lang} className="border-0" pinned={pinned} />
    </div>
  );
}
