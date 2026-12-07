// Writes the shadcn registries from the library's own files, so what is registered and what each item needs
// can't drift from the code:
//
//   node scripts/registry.mjs gen            write registries/*.registry.json
//   node scripts/registry.mjs check          exit 1 if they are not what `gen` would write, or anything is wrong
//   node scripts/registry.mjs graph          write content/registry.generated.json (the showcase sites read it), with the
//                                            files that start with `// @docs-page`: the ones that have a page
//
//   --src <dir>    where components/, hooks/ and lib/ are. "src" in the library; "." in the showcase sites.
//   --out <path>   registries/ for gen and check, content/registry.generated.json for graph
//   --base <url>   where the registries are hosted. It is in every item that needs another. Without it: PROJECT_REGISTRY_URL
//                  (REGISTRY_URL also works) from the shell, `.env.local` or `.env`, the address the docs show too.
//   --name <name>  the registry's name. Without it: PROJECT_REGISTRY_NAME from the same places, or "challenges".
//
// The layout, one registry per kind, one item per row:
//
//   components   a folder of components/ui, with everything in it   registry:ui     components/<folder>
//   hooks        a file of hooks                                    registry:hook   hooks/<name>
//   contexts     a file of lib/contexts                             registry:lib    contexts/<name>
//   engines      a folder of lib/engines, with everything in it     registry:lib    engines/<folder>
//   tools        a file of lib/tools, in any subfolder              registry:lib    tools/<name>
//   states       a file of lib/state                                registry:lib    states/<name>
//
// The type of every FILE is its registry's, and never "whatever it is": the CLI puts a file by its type (ui, hook, lib)
// and keeps the folders below that, so a `.tools.ts` next to its component, typed `registry:lib`, would land in `lib/`
// and break the component's `./x.tools` import. An item's name is its folder or file, in kebab-case.
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import { loadEnv, registryName, registryUrl } from "./env.mjs";

const posix = (p) => p.replaceAll("\\", "/");

const KINDS = [
  { dir: "components", scan: "components/ui", by: "folder", type: "registry:ui" },
  { dir: "hooks", scan: "hooks", by: "file", type: "registry:hook" },
  { dir: "contexts", scan: "lib/contexts", by: "file", type: "registry:lib" },
  { dir: "engines", scan: "lib/engines", by: "folder", type: "registry:lib" },
  { dir: "tools", scan: "lib/tools", by: "file", type: "registry:lib" },
  { dir: "states", scan: "lib/state", by: "file", type: "registry:lib" },
];

/**
 * The flag that says a file has a page of its own on the website, written as a comment at the top of the file:
 *
 *     // @docs-page
 *
 * Only a file that carries it gets one. The rest of a folder's files (the contexts, stores and tools next to a
 * component, the parts of an engine) are documented on the page of the item they belong to. `shadcn add` removes
 * the comments a file starts with, so the flag never reaches a project that installs the file.
 */
export const PAGE_FLAG = "@docs-page";
const FLAG_LINE = /^(?:\uFEFF|#!.*\n)?(\s*\/\/[ \t]*@docs-page\b[^\n]*(?:\n|$))/;

/**
 * The comments a file starts with: everything before its first statement. A flag is only a flag up here, so the
 * word in a doc comment further down, or in a string, does nothing.
 */
export function leadingComments(text) {
  let rest = text.replace(/^(?:\uFEFF|#!.*\n)/, "");
  let head = "";
  for (;;) {
    const m = /^\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.exec(rest);
    if (!m) return head;
    head += m[0];
    rest = rest.slice(m[0].length);
  }
}

/** Whether the file asks for a page of its own. */
export const hasPageFlag = (text) => new RegExp(`(?:^|\\s|\\*|/)${PAGE_FLAG}(?![\\w-])`).test(leadingComments(text));

const SOURCE = /\.(?:tsx?|css)$/;
const NOT_SOURCE = /\.(?:test|spec)\.[jt]sx?$|\.d\.ts$|(?:^|\/)__tests__\//;
// The CLI assumes React; everything else an item imports must be listed so that the CLI installs it.
const ASSUMED = /^(?:react|react-dom)(?:\/|$)|^node:/;

export const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

function args(argv) {
  const [cmd, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 2) flags[rest[i].replace(/^--/, "")] = rest[i + 1];
  return { cmd, flags };
}

const walk = (dir) =>
  !fs.existsSync(dir)
    ? []
    : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = posix(path.join(dir, e.name));
        return e.isDirectory() ? walk(p) : [p];
      });

/** Everything that is registered, and what each item needs. `src` is the folder that `@/` stands for. */
export function scan(src) {
  const items = new Map(); // "components/accordion" -> item
  const owner = new Map(); // "components/ui/accordion/accordion.components.tsx" (from src) -> "components/accordion"
  const problems = [];

  for (const kind of KINDS) {
    const root = posix(path.join(src, kind.scan));
    const files = walk(root).filter((f) => SOURCE.test(f) && !NOT_SOURCE.test(f));

    for (const file of files) {
      const rel = posix(path.relative(root, file));
      const first = rel.split("/")[0];
      const name = kebab(kind.by === "folder" ? first : path.basename(file).split(".")[0]);
      // A file directly in a folder-kind's root has no folder to be an item of.
      if (kind.by === "folder" && !rel.includes("/")) {
        problems.push(`${posix(path.relative(src, file))} is directly in ${kind.scan}/, not in a folder, so it is in no item.`);
        continue;
      }

      const key = `${kind.dir}/${name}`;
      let item = items.get(key);
      if (!item) items.set(key, (item = { key, kind: kind.dir, name, type: kind.type, files: [], needs: new Set(), npm: new Set() }));
      item.files.push(posix(path.relative(src, file)));
    }
  }

  // In a registry of files, one item is one file. Two that make the same name, like `a.tools.ts` and `a.tools.react.ts`, are one item by accident.
  for (const item of items.values()) {
    if (KINDS.find((k) => k.dir === item.kind).by === "file" && item.files.length > 1) {
      problems.push(`${item.files.join(" and ")} are both "${item.key}". Rename one: an item is one file here.`);
    }
  }

  for (const item of items.values()) {
    item.files.sort((a, b) => Number(/\.components\.tsx?$/.test(b)) - Number(/\.components\.tsx?$/.test(a)) || a.localeCompare(b));
    for (const f of item.files) owner.set(f, item.key);
  }

  // `shadcn add` drops the comments a file starts with (its cleanup step runs on every file), so a header, and the doc
  // of whatever comes first when nothing does, never reaches the developer. Nothing in a registry can prevent that.
  const loses = [];
  const pages = [];
  for (const f of owner.keys()) {
    if (!/\.tsx?$/.test(f)) continue;
    const text = fs.readFileSync(path.join(src, f), "utf8");
    if (hasPageFlag(text)) pages.push(f);
    // The flag is the one leading comment that is meant to go, so a file that starts with nothing else loses nothing.
    const kept = text.replace(FLAG_LINE, (whole, line) => whole.slice(0, whole.length - line.length));
    if (/^(?:\uFEFF|#!.*\n)?\s*(?:\/\/|\/\*)/.test(kept)) loses.push(f);
  }

  const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
  const isFile = (p) => fs.existsSync(path.join(src, p)) && fs.statSync(path.join(src, p)).isFile();
  /** The file an import means, from `src`, or undefined. */
  const resolve = (from, spec) => {
    const base = spec.startsWith("@/") ? spec.slice(2) : path.join(path.dirname(from), spec);
    return EXTENSIONS.map((e) => posix(path.normalize(base + e))).find(isFile);
  };

  for (const item of items.values()) {
    for (const f of item.files) {
      if (!/\.tsx?$/.test(f)) continue;
      const text = fs.readFileSync(path.join(src, f), "utf8");
      for (const { fileName: spec } of ts.preProcessFile(text, true, true).importedFiles) {
        if (spec.startsWith("@/") || spec.startsWith(".")) {
          const target = resolve(f, spec);
          const dep = target && owner.get(target);
          if (!target) problems.push(`${f} imports "${spec}", which is not a file.`);
          else if (!dep) problems.push(`${f} imports "${spec}" (${target}), which is in no registry. Move it into components/ui, hooks or lib/{tools,engines,state,contexts}.`);
          else if (dep !== item.key) item.needs.add(dep);
        } else if (!ASSUMED.test(spec)) {
          item.npm.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
        }
      }
    }
  }

  // An item that needs itself, however far round, can't be installed: the CLI would follow the loop.
  const state = new Map();
  const visit = (key, stack) => {
    if (state.get(key) === 2) return;
    if (state.get(key) === 1) {
      problems.push(`Circular: ${[...stack.slice(stack.indexOf(key)), key].join(" -> ")}.`);
      return;
    }
    state.set(key, 1);
    for (const next of items.get(key).needs) visit(next, [...stack, key]);
    state.set(key, 2);
  };
  for (const key of items.keys()) visit(key, []);

  // Files that sit next to the library but in none of the registries are named, since "everything is registered" is the point.
  const scanned = KINDS.map((k) => posix(path.join(src, k.scan)) + "/");
  const unregistered = ["components", "hooks", "lib"]
    .flatMap((d) => walk(posix(path.join(src, d))))
    .filter((f) => SOURCE.test(f) && !NOT_SOURCE.test(f) && !scanned.some((s) => f.startsWith(s)))
    .map((f) => posix(path.relative(src, f)));

  // A flag on a file that no registry has isn't read, and would never get its page: say so rather than ignore it.
  for (const f of unregistered) {
    if (/\.tsx?$/.test(f) && hasPageFlag(fs.readFileSync(path.join(src, f), "utf8"))) {
      problems.push(`${f} has ${PAGE_FLAG} but is in no registry, so it can't have a page. Move it into one.`);
    }
  }

  return { items, owner, problems, unregistered, loses: loses.sort(), pages: pages.sort() };
}

/**
 * The files the pages of `content/docs` are written for: every `file: "…"` in them. The pages are written by hand, and
 * the flags are what the scripts read, so this is how the two are held to each other.
 */
function documentedFiles(src) {
  const dir = path.join(src, "content", "docs");
  if (!fs.existsSync(dir)) return null;
  const files = new Set();
  for (const f of walk(posix(dir)).filter((p) => p.endsWith(".ts"))) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/^\s*file:\s*"([^"]+)"/gm)) files.add(m[1]);
  }
  return files;
}

const sorted = (set) => [...set].sort();

/** The JSON of each registry, as `shadcn build` reads it. */
export function registries(src, { base, name, srcDir }) {
  const { items, problems, unregistered, loses } = scan(src);
  const urlOf = (key) => `${base.replace(/\/$/, "")}/${key}.json`;
  const out = {};

  for (const kind of KINDS) {
    out[kind.dir] = {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name,
      homepage: base,
      items: [...items.values()]
        .filter((i) => i.kind === kind.dir)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((i) => ({
          name: i.name,
          type: i.type,
          ...(i.npm.size ? { dependencies: sorted(i.npm) } : {}),
          ...(i.needs.size ? { registryDependencies: sorted(i.needs).map(urlOf) } : {}),
          files: i.files.map((f) => ({ path: posix(path.join(srcDir, f)), type: i.type })),
        })),
    };
  }
  return { out, problems, unregistered, loses };
}

const render = (json) => JSON.stringify(json, null, 2) + "\n";

const canonical = (v) =>
  Array.isArray(v) ? v.map(canonical) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])])) : v;

/** Whether a file says what `json` says, however it is formatted: an editor that formats on save wraps and unwraps arrays. */
const sameJson = (text, json) => {
  try {
    return JSON.stringify(canonical(JSON.parse(text))) === JSON.stringify(canonical(json));
  } catch {
    return false;
  }
};

function main() {
  const { cmd, flags } = args(process.argv.slice(2));
  const srcDir = flags.src ?? "src";
  const src = path.resolve(srcDir);

  if (!["gen", "check", "graph"].includes(cmd)) {
    console.error("usage: node scripts/registry.mjs gen|check|graph [--src src] [--out registries] [--base https://…] [--name challenges]");
    process.exit(2);
  }

  if (cmd === "graph") {
    const { items, owner, problems, pages } = scan(src);
    if (problems.length) {
      for (const p of problems) console.error(`registry: ${p}`);
      process.exit(1);
    }
    const graph = {
      items: Object.fromEntries(
        [...items.values()].map((i) => [i.key, { kind: i.kind, name: i.name, type: i.type, files: i.files, needs: sorted(i.needs), npm: sorted(i.npm) }]),
      ),
      files: Object.fromEntries(owner),
      // The files that start with `// @docs-page`: the only ones that have a page of their own on the site.
      pages,
    };
    fs.writeFileSync(path.resolve(flags.out ?? "content/registry.generated.json"), render(graph));

    // The pages are written by hand, so hold them to the flags: a flag with no page is a page that was never written.
    const documented = documentedFiles(src);
    if (documented) {
      for (const f of pages) if (!documented.has(f)) console.warn(`registry: ${f} has ${PAGE_FLAG}, but no page in content/docs is written for it.`);
    }
    console.log(`registry: ${items.size} items, ${pages.length} files with a page`);
    return;
  }

  // `--base` wins, then PROJECT_REGISTRY_URL from the shell, `.env.local` or `.env`: the address the docs show.
  loadEnv();
  const base = flags.base ? flags.base.replace(/\/+$/, "") : registryUrl();
  const dir = path.resolve(flags.out ?? "registries");
  const { out, problems, unregistered, loses } = registries(src, { base, name: flags.name ?? registryName(), srcDir });

  let bad = problems.length > 0;
  for (const p of problems) console.error(`registry: ${p}`);
  for (const f of unregistered) console.warn(`registry: ${f} is not in any registry.`);
  for (const f of loses) console.warn(`registry: ${f} starts with a comment, which \`shadcn add\` removes. Put a statement above it to keep it.`);

  if (cmd === "gen") {
    if (bad) process.exit(1);
    fs.mkdirSync(dir, { recursive: true });
    for (const [kind, json] of Object.entries(out)) {
      fs.writeFileSync(path.join(dir, `${kind}.registry.json`), render(json));
      console.log(`registry: ${kind.padEnd(10)} ${json.items.length} items`);
    }
    return;
  }

  for (const [kind, json] of Object.entries(out)) {
    const file = path.join(dir, `${kind}.registry.json`);
    const now = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (now === null || !sameJson(now, json)) {
      console.error(`registry: ${posix(path.relative(process.cwd(), file))} is ${now === null ? "missing" : "out of date"}. Run: npm run registry:gen`);
      bad = true;
    }
  }
  if (bad) process.exit(1);
  console.log("registry: up to date");
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
