// Builds the props tables, read from the components' own JSDoc, so the docs can't drift from the code:
//   content/api.generated/manifest.json   which file each prop type and function is in
//   content/api.generated/chunks/*.json   the prop types and functions of one component folder or one file
// They are separate files so that a page loads only the tables it shows (content/api.ts), not every page's.
//   demos/index.generated.ts              every demo, by id, for site/demo-registry.ts. A Server Component can't use a glob
//                                         import, so the list is written out here, and a new demo file is in it the next time
//                                         this runs (`npm run dev` and `npm run build` run it first).
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

// Every path this script writes out or compares is POSIX style. On Windows `path` joins with backslashes, which
// become escape sequences inside the generated import strings, and TypeScript reports its files with forward slashes.
const posix = (p) => p.replaceAll("\\", "/");
const root = posix(path.resolve(import.meta.dirname, ".."));
const walk = (dir, test) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = posix(path.join(dir, e.name));
    return e.isDirectory() ? walk(p, test) : test(p) ? [p] : [];
  });

/* ----------------------------- props from JSDoc ---------------------------- */

const files = [
  ...walk(path.join(root, "components/ui"), (p) => /\.components\.tsx$|\.contexts\.tsx$|\.store\.ts$|\.tools\.ts$|\.hooks\.tsx?$/.test(p)),
  ...walk(path.join(root, "hooks"), (p) => p.endsWith(".ts")),
  ...walk(path.join(root, "lib/tools"), (p) => p.endsWith(".ts")),
  ...walk(path.join(root, "lib/engines"), (p) => /\.tsx?$/.test(p)),
  // The contexts that are shared between components, which have pages of their own. (The ones that belong to one
  // component are in its folder, read above.)
  ...walk(path.join(root, "lib/contexts"), (p) => /\.tsx?$/.test(p)),
  ...walk(path.join(root, "lib/state"), (p) => p.endsWith(".ts")),
];

const program = ts.createProgram(files, { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022, skipLibCheck: true });

const tidy = (s) => (s ?? "").replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();
const docOf = (node) => {
  const block = node.jsDoc?.at(-1);
  if (!block) return { description: "", tags: {} };
  const tags = {};
  for (const t of block.tags ?? []) tags[t.tagName.text] = tidy(ts.getTextOfJSDocComment(t.comment));
  return { description: tidy(ts.getTextOfJSDocComment(block.comment)), tags };
};
// `HTMLAttributes<HTMLSpanElement>` is what a <span> takes. The element's interface is named for its tag, mostly.
const TAG_OF = { Paragraph: "p", Anchor: "a", UList: "ul", OList: "ol", LI: "li", Heading: "h2", Image: "img", TableCell: "td", TableRow: "tr" };
const nativeOf = (text) => {
  const el = text.match(/\bHTMLAttributes<HTML(\w+)Element>/)?.[1];
  return text.match(/ComponentProps<"(\w+)">/)?.[1] ?? (el ? (TAG_OF[el] ?? el.toLowerCase()) : undefined);
};

/** The props written out in an interface or a type literal. */
const propsOf = (members, sf) =>
  members.filter((m) => ts.isPropertySignature(m) || ts.isMethodSignature(m)).map((m) => {
    const d = docOf(m);
    // `cancel(): void` reads as a property of type `() => void`.
    const type = ts.isMethodSignature(m)
      ? `${m.typeParameters ? `<${m.typeParameters.map((t) => t.getText(sf)).join(", ")}>` : ""}(${m.parameters.map((p) => p.getText(sf)).join(", ")}) => ${m.type?.getText(sf) ?? "void"}`
      : (m.type?.getText(sf) ?? "unknown");
    return {
      name: m.name.getText(sf),
      type: tidy(type),
      required: !m.questionToken,
      default: d.tags.default ?? null,
      description: d.description,
    };
  });

const interfaces = {};
const components = {};

for (const sf of program.getSourceFiles()) {
  if (!files.includes(sf.fileName)) continue;
  const file = posix(path.relative(root, sf.fileName));

  sf.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node)) {
      const extendsText = (node.heritageClauses ?? []).flatMap((c) => c.types.map((t) => t.getText(sf)));
      const props = propsOf(node.members, sf);
      interfaces[node.name.text] = {
        file,
        description: docOf(node).description,
        extends: extendsText,
        native: extendsText.map(nativeOf).find(Boolean) ?? null,
        props,
      };
    } else if (ts.isTypeAliasDeclaration(node) && /Props$/.test(node.name.text)) {
      // `type XProps = React.HTMLAttributes<…> & { … }` has the props of the literal, and builds on the rest.
      const parts = ts.isIntersectionTypeNode(node.type) ? node.type.types : [node.type];
      const rest = parts.filter((t) => !ts.isTypeLiteralNode(t)).map((t) => tidy(t.getText(sf)));
      interfaces[node.name.text] = {
        file,
        description: docOf(node).description,
        extends: rest,
        native: rest.map(nativeOf).find(Boolean) ?? null,
        props: parts.filter(ts.isTypeLiteralNode).flatMap((t) => propsOf(t.members, sf)),
      };
    } else if (
      ts.isFunctionDeclaration(node) &&
      node.name &&
      // Everything in the shared hooks and tools; in a component file, components and hooks.
      (/^(?:hooks|lib)\/|\.contexts\.tsx?$/.test(file)
        ? node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
        : /^(?:[A-Z]|use[A-Z])/.test(node.name.text))
    ) {
      // An overloaded function has one declaration per signature. The first one with a description is the one that has it.
      const doc = docOf(node);
      const known = components[node.name.text];
      if (!known || (!known.description && doc.description)) components[node.name.text] = { file, ...doc };
    }
  });
}

// A type that builds on another of ours (`Omit<CollapsibleProps, "open">`) takes the same native element as that one.
for (let changed = true; changed; ) {
  changed = false;
  for (const info of Object.values(interfaces)) {
    if (info.native) continue;
    for (const text of info.extends) {
      for (const [, name] of text.matchAll(/\b([A-Z]\w*)\b/g)) {
        const native = interfaces[name]?.native;
        if (native) {
          info.native = native;
          changed = true;
          break;
        }
      }
      if (info.native) break;
    }
  }
}

// What the source leaves undocumented, said here instead: content/api.overrides.json is { "Interface": { "prop": { "description", "default" } } }.
// The source wins where it has something, and a name that no longer exists stops the build rather than going stale.
const overridesFile = path.join(root, "content/api.overrides.json");
if (fs.existsSync(overridesFile)) {
  for (const [name, byProp] of Object.entries(JSON.parse(fs.readFileSync(overridesFile, "utf8")))) {
    for (const [prop, note] of Object.entries(byProp)) {
      const target = interfaces[name]?.props.find((p) => p.name === prop);
      if (!target) {
        console.error(`extract-api: api.overrides.json documents ${name}.${prop}, which isn't there.`);
        process.exit(1);
      }
      target.description ||= note.description ?? "";
      target.default ??= note.default ?? null;
    }
  }
}

// An empty result means the paths didn't match what TypeScript reported, and the docs would render with no API tables. Stop before anything is overwritten.
if (Object.keys(interfaces).length === 0) {
  console.error("extract-api: no prop types were extracted. Check the paths.");
  process.exit(1);
}

// The tables are written in pieces, one per component folder (its components, contexts, hooks and store, which are
// what a component page shows) or, for the shared hooks, tools, state and engines, one per file. A page loads the pieces
// its parts are in, found in the manifest.
const chunkOf = (file) => {
  const folder = file.match(/^components\/ui\/([^/]+)\//);
  return folder ? `ui-${folder[1]}` : file.replace(/\.tsx?$/, "").replaceAll("/", "-");
};

const chunks = {};
const manifest = { interfaces: {}, components: {} };
for (const kind of ["interfaces", "components"]) {
  for (const [name, info] of Object.entries(kind === "interfaces" ? interfaces : components)) {
    const key = chunkOf(info.file);
    (chunks[key] ??= { interfaces: {}, components: {} })[kind][name] = info;
    manifest[kind][name] = key;
  }
}

// Start clean, so a file that no longer has anything to document doesn't leave its old piece behind.
const out = path.join(root, "content/api.generated");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "chunks"), { recursive: true });

for (const [key, chunk] of Object.entries(chunks)) {
  fs.writeFileSync(path.join(out, "chunks", `${key}.json`), JSON.stringify(chunk, null, 2) + "\n");
}
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log(
  `api: ${Object.keys(interfaces).length} prop types, ${Object.keys(components).length} components, in ${Object.keys(chunks).length} files`,
);

/* ---------------------------------- demos ---------------------------------- */

// `demos/<id>.demo.tsx` is the demo with that id, e.g. `autocomplete/basic` or `hooks/useBreakpoint/basic`. Snippets
// (`.snippet.tsx`) are only shown as code, so they are not in the list. Sorted, so the file only changes when a demo does.
const demosDir = path.join(root, "demos");
const demoFiles = walk(demosDir, (p) => p.endsWith(".demo.tsx")).sort();
if (demoFiles.length === 0) {
  console.error("extract-api: no demos were found. Check the paths.");
  process.exit(1);
}

const demoIds = demoFiles.map((file) => posix(path.relative(demosDir, file)).replace(/\.demo\.tsx$/, ""));
const demosIndex = [
  "// Written by `npm run extract-api` (src/scripts/extract-api.mjs) from the `*.demo.tsx` files in this folder. Don't edit it.",
  'import type { ComponentType } from "react";',
  "",
  ...demoIds.map((id, i) => `import d${i} from "./${id}.demo";`),
  "",
  "/** Every demo, by id: its path in `demos/`, without `.demo.tsx`. Each file starts with \"use client\". */",
  "export const demos: Record<string, ComponentType> = {",
  ...demoIds.map((id, i) => `  ${JSON.stringify(id)}: d${i},`),
  "};",
  "",
].join("\n");
fs.writeFileSync(path.join(demosDir, "index.generated.ts"), demosIndex);

console.log(`demos: ${demoIds.length} in demos/index.generated.ts`);
