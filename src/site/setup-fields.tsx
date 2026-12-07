"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/tools/cn.tools";
import { DEFAULT_IMPORT_PATH, normalizeImportPath } from "@/site/import-path";
import { DEFAULT_REGISTRY_NAME, normalizeRegistryName } from "@/site/registry-name";
import { withSetup } from "@/site/setup";
import { clearImportPath, setImportPath, useImportPath } from "@/site/use-import-path";
import { clearRegistryName, setRegistryName, useRegistryName } from "@/site/use-registry-name";
import { useSetup } from "@/site/use-setup";

/**
 * One input for a setting the viewer can change. A valid value is used as it is typed, everywhere on the site, and kept
 * in this browser; one that can't be one is not used, and the field says why. Typing the site's own value, or Reset,
 * forgets the choice, so what the site says after that is what its `.env` says.
 */
function SetupField({
  label,
  shown: stored,
  initial,
  normalize,
  set,
  clear,
  help,
  invalidHelp,
  example,
}: {
  label: string;
  /** What is stored now: the box shows it when it has no focus, so a change from another tab or field shows up. */
  shown: string;
  /** What the site says, with no choice made. */
  initial: string;
  normalize: (typed: string) => string | null;
  set: (value: string) => void;
  clear: () => void;
  help: string;
  invalidHelp: string;
  /** A line that has the setting in it, with the stored value in. */
  example: string;
}) {
  const id = useId();
  // What is in the box while it has focus.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? stored;
  const valid = normalize(text) !== null;

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id={id}
          value={text}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-invalid={!valid}
          aria-describedby={`${id}-help ${id}-example`}
          onChange={(event) => {
            setDraft(event.target.value);
            const next = normalize(event.target.value);
            if (next === null) return;
            // The site's own value is not a choice: keep nothing, so a change in `.env` is seen.
            if (next === initial) clear();
            else set(next);
          }}
          onBlur={() => setDraft(null)}
          className={cn(
            "min-w-0 flex-1 rounded-md border bg-white px-2.5 py-1.5 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-signal",
            valid ? "border-rule" : "border-red-500",
          )}
        />
        <button
          type="button"
          disabled={normalize(stored) === initial && draft === null}
          onClick={() => {
            clear();
            setDraft(null);
          }}
          className="cursor-pointer rounded-md border border-rule px-2.5 py-1.5 hover:bg-plate disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          Reset
        </button>
      </div>
      <p id={`${id}-help`} role={valid ? undefined : "alert"} className={cn("mt-2", valid ? "text-quiet" : "text-red-700")}>
        {valid ? help : invalidHelp}
      </p>
      <pre id={`${id}-example`} className="mt-2 whitespace-pre-wrap break-all rounded-md border border-rule bg-paper px-2.5 py-1.5 font-mono text-xs">
        {example}
      </pre>
    </div>
  );
}

/** What the viewer's imports start with. `@/` unless they say otherwise. */
export function ImportPathField() {
  const setup = useSetup();
  return (
    <SetupField
      label="Import path"
      shown={setup.importPath}
      initial={DEFAULT_IMPORT_PATH}
      normalize={normalizeImportPath}
      set={setImportPath}
      clear={clearImportPath}
      help="What your imports start with, before components/, hooks/ or lib/. Every example and every Copy button uses it."
      invalidHelp="Letters, digits and @ ~ # _ - . / only, with no spaces. Examples: @/  ~/  #app/  ../"
      example={withSetup('import { Dialog } from "@/components/ui/dialog/dialog.components";', setup)}
    />
  );
}

/** The name the viewer registered the library under in `components.json`. The site's, from `.env`, unless they say otherwise. */
export function RegistryNameField() {
  const setup = useSetup();
  const stored = useRegistryName();
  return (
    <SetupField
      label="Registry name"
      shown={`@${stored}`}
      initial={DEFAULT_REGISTRY_NAME}
      normalize={normalizeRegistryName}
      set={setRegistryName}
      clear={clearRegistryName}
      help={`The key of the library in the "registries" of your components.json. Every command and example uses it. This site calls it @${DEFAULT_REGISTRY_NAME}.`}
      invalidHelp="Letters, digits, - and _ only, starting with a letter or digit, with no spaces. Example: @acme"
      example={withSetup(`npx shadcn@latest add @${DEFAULT_REGISTRY_NAME}/components/dialog`, setup)}
    />
  );
}

/**
 * Everything the viewer can set so that the examples need no editing. It is in the header's popover and in the Guide, and
 * both change the same stored values. The registry's address is not here: it is where this site's files are.
 */
export function SetupFields({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-5 text-sm", className)}>
      <ImportPathField />
      <RegistryNameField />
    </div>
  );
}
