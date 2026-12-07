"use client";

import { useSyncExternalStore } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";
import { CopyButton } from "@/site/copy-button";
import { withRegistryName } from "@/site/registry-name";
import { useRegistryName } from "@/site/use-registry-name";

type Manager = "npm" | "pnpm" | "yarn" | "bun";

const MANAGERS: { value: Manager; label: string }[] = [
  { value: "npm", label: "npm" },
  { value: "pnpm", label: "pnpm" },
  { value: "yarn", label: "yarn" },
  { value: "bun", label: "bun" },
];

/** Install a package. */
const ADD: Record<Manager, string> = { npm: "npm i", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" };
/** Run a package's command without installing it. */
const RUN: Record<Manager, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };

// The choice is shared by every command on the page and kept for the next visit. It is a store, not state, so that
// changing one box changes the others, and reading it is safe: the server renders "npm", and the client switches
// to the saved one after it has hydrated, with no mismatch.
const listeners = new Set<() => void>();
let chosen: Manager | null = null;

const isManager = (v: unknown): v is Manager => MANAGERS.some((m) => m.value === v);

function read(): Manager {
  if (chosen) return chosen;
  try {
    const saved = localStorage.getItem("pm");
    if (isManager(saved)) return saved;
  } catch {}
  return "npm";
}

function choose(next: Manager) {
  chosen = next;
  try {
    localStorage.setItem("pm", next);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changed it.
  const onStorage = (e: StorageEvent) => {
    if (e.key === "pm") {
      chosen = null;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function usePackageManager() {
  return useSyncExternalStore(subscribe, read, () => "npm" as Manager);
}

function CommandBox({ command, manager }: { command: string; manager: Manager }) {
  // The command has the site's registry name in it (`@challenges/…`); the viewer sees theirs. Copy does the same.
  const shown = withRegistryName(command, useRegistryName());
  return (
    <div className="overflow-hidden rounded-md border border-rule bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-rule px-2 py-1">
        <Select
          options={MANAGERS}
          value={manager}
          onValueChange={(next) => isManager(next) && choose(next)}
        >
          <SelectTrigger
            aria-label="Package manager"
            className="w-24 cursor-pointer rounded px-2 py-0.5 font-mono text-xs hover:bg-plate"
          />
          <SelectContent className="font-mono text-xs" />
        </Select>
        <CopyButton text={command} label="Copy command" />
      </div>
      <pre className="overflow-x-auto px-4 py-3 text-[0.8125rem]">
        <code>{shown}</code>
      </pre>
    </div>
  );
}

/** An npm package to install, with the command for your package manager. */
export function InstallCommand({ packages }: { packages: string }) {
  const manager = usePackageManager();
  return <CommandBox manager={manager} command={`${ADD[manager]} ${packages}`} />;
}

/**
 * `shadcn add`, for your package manager. Pass what to add: `@challenges/components/accordion`, or a URL. It is
 * always one line, so it pastes the same in any shell; a long one scrolls.
 */
export function ShadcnCommand({ add }: { add: string | string[] }) {
  const manager = usePackageManager();
  const list = typeof add === "string" ? [add] : add;
  return <CommandBox manager={manager} command={`${RUN[manager]} shadcn@latest add ${list.join(" ")}`} />;
}

/** `shadcn init`, for the project that has no `components.json` yet. */
export function ShadcnInitCommand() {
  const manager = usePackageManager();
  return <CommandBox manager={manager} command={`${RUN[manager]} shadcn@latest init`} />;
}
