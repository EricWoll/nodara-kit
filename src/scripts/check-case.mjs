// Finds imports that name a file in a different letter case from the one git tracks.
//
// Windows and macOS ignore case, so `@/components/ui/searchBar/searchBar.components` works there even when the repository
// has `searchbar/searchbar.components.tsx` (git doesn't record a rename that only changes case, so a folder that was
// once lower-case stays lower-case in the repository). Netlify, Vercel and CI run Linux, which does not ignore case:
// "Module not found: Can't resolve '@/components/ui/searchBar/searchBar.components'", from a project that built fine here.
// This runs before every build and says which paths, and how to fix them, before anything is pushed.
//
//   node src/scripts/check-case.mjs
//
// It compares each import with `git ls-files` (what a clean checkout has, plus files not yet added), and only reports a
// path that matches one of them except for case. An import of a file that isn't there at all is the compiler's to report.
// Without git, or outside a repository, it does nothing.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

let tracked;
try {
  const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });
  tracked = out.split("\0").filter(Boolean);
} catch {
  process.exit(0);
}
if (tracked.length === 0) process.exit(0);

const exact = new Set(tracked);
const byLower = new Map();
for (const file of tracked) {
  const key = file.toLowerCase();
  byLower.set(key, [...(byLower.get(key) ?? []), file]);
}

const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".css"];

/** The files an import of `base` (a path from the project's root, no extension guessed yet) can mean. */
const candidates = (base) => [
  ...EXTENSIONS.map((ext) => base + ext),
  ...EXTENSIONS.slice(1).map((ext) => `${base}/index${ext}`),
];

/** What the tracked paths have in place of the case-mismatched `base`, or null when it is fine or not there at all. */
function mismatch(base) {
  const options = candidates(base);
  if (options.some((c) => exact.has(c))) return null;
  for (const c of options) {
    const found = byLower.get(c.toLowerCase());
    if (found) return { wanted: c, tracked: found[0] };
  }
  return null;
}

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+)["']([^"']+)["']/g;
const problems = [];

function scan(file) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  for (const [, spec] of text.matchAll(IMPORT)) {
    let base;
    if (spec.startsWith("@/")) base = `src/${spec.slice(2)}`;
    else if (spec.startsWith(".")) base = path.posix.join(path.posix.dirname(file), spec);
    else continue;
    const found = mismatch(base);
    if (found) problems.push({ file, spec, ...found });
  }
}

for (const file of tracked) {
  if (/^(src|app)\/.*\.(ts|tsx|mjs|css)$/.test(file) && !file.includes(".generated") && fs.existsSync(path.join(root, file))) scan(file);
}

if (problems.length === 0) process.exit(0);

// One `git mv` pair per folder or file that differs, from the shallowest down, so each is renamed under its fixed parent.
// Two steps, because a rename that only changes case is a no-op on a computer that ignores it.
const renames = new Map();
for (const { wanted, tracked: have } of problems) {
  const want = wanted.split("/");
  const got = have.split("/");
  for (let i = 0; i < want.length; i++) {
    if (want[i] === got[i]) continue;
    const parent = want.slice(0, i).join("/");
    const from = [parent, got[i]].filter(Boolean).join("/");
    const to = [parent, want[i]].filter(Boolean).join("/");
    renames.set(from, { depth: i, to });
  }
}
const fixes = [...renames].sort((a, b) => a[1].depth - b[1].depth || a[0].localeCompare(b[0]));

const byFile = new Map();
for (const p of problems) byFile.set(p.file, [...(byFile.get(p.file) ?? []), p]);

console.error(`
check:case: ${problems.length} import${problems.length === 1 ? "" : "s"} in ${byFile.size} file${byFile.size === 1 ? "" : "s"} name a path in a different letter case from the one git has.
This computer ignores case, so they work here. Netlify, Vercel and CI run Linux, which doesn't: the build fails there with
"Module not found".
`);
for (const [file, list] of [...byFile].slice(0, 8)) {
  console.error(`  ${file}`);
  for (const p of list.slice(0, 2)) console.error(`    imports  ${p.spec}\n    git has  ${p.tracked}`);
}
if (byFile.size > 8) console.error(`  ...and ${byFile.size - 8} more files`);
console.error(`
Fix it in git, then commit and push:

  git config core.ignorecase false
${fixes.map(([from, { to }]) => `  git mv "${from}" "${to}__case" && git mv "${to}__case" "${to}"`).join("\n")}
  git commit -am "Fix the letter case of paths"
`);
process.exit(1);
