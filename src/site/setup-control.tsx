"use client";

import { SlidersHorizontal } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";
import { DEFAULT_IMPORT_PATH } from "@/site/import-path";
import { DEFAULT_REGISTRY_NAME } from "@/site/registry-name";
import { SetupFields } from "@/site/setup-fields";
import { useSetup } from "@/site/use-setup";

/**
 * The header's button for the viewer's setup, the import path and the registry name. It opens the fields, and has a dot
 * when either is not what the site says, so it is plain at a glance that the examples have been changed.
 */
export function SetupControl() {
  const { importPath, registryName } = useSetup();
  const changed = importPath !== DEFAULT_IMPORT_PATH || registryName !== DEFAULT_REGISTRY_NAME;

  return (
    <Popover clickToOpen>
      <PopoverTrigger
        aria-label={`Your setup: import path ${importPath}, registry @${registryName}. Change it`}
        className="relative flex cursor-pointer items-center gap-1.5 rounded-md p-2 text-quiet hover:bg-plate hover:text-ink"
      >
        <SlidersHorizontal className="size-5" aria-hidden />
        <span className="hidden text-sm sm:block">Setup</span>
        {changed && <span aria-hidden data-changed className="absolute end-1.5 top-1.5 size-2 rounded-full bg-signal" />}
      </PopoverTrigger>
      <PopoverContent aria-label="Your setup" align="end" className="w-[min(24rem,calc(100vw-1.5rem))] rounded-lg border border-rule bg-white p-4 shadow-lg">
        <SetupFields />
      </PopoverContent>
    </Popover>
  );
}
