import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import githubLight from "shiki/themes/github-light.mjs";
import bash from "shiki/langs/bash.mjs";
import css from "shiki/langs/css.mjs";
import html from "shiki/langs/html.mjs";
import json from "shiki/langs/json.mjs";
import tsx from "shiki/langs/tsx.mjs";
import typescript from "shiki/langs/typescript.mjs";

/*
 * Syntax highlighting, done on the server. The pages are drawn (at build time, for these) with the colours already in
 * the markup, so the browser downloads no highlighter, no grammar and no theme. Import this from a Server Component,
 * never from one that starts with "use client".
 */

export type CodeLang = "tsx" | "ts" | "bash" | "css" | "json" | "html";

const THEME = "github-light";

let core: Promise<HighlighterCore> | undefined;
const done = new Map<string, string>();

/** One highlighter for the whole process, created on first use. */
function highlighter() {
  core ??= createHighlighterCore({
    themes: [githubLight],
    langs: [tsx, typescript, bash, css, json, html],
    engine: createJavaScriptRegexEngine(),
  });
  return core;
}

/** The highlighted markup for `code`: shiki's `<pre class="shiki github-light">…</pre>`. */
export async function highlight(code: string, lang: CodeLang = "ts"): Promise<string> {
  const text = code.replace(/\n$/, "");
  const key = `${lang}\0${text}`;
  const hit = done.get(key);
  if (hit) return hit;

  const hl = await highlighter();
  const markup = hl.codeToHtml(text, { lang: lang === "ts" ? "typescript" : lang, theme: THEME });
  done.set(key, markup);
  return markup;
}
