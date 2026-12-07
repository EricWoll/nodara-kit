"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { NavBarToggle } from "@/components/ui/navigationBar/navigationBar.components";
import { SetupControl } from "@/site/setup-control";
import { ReadingProgress } from "@/site/reading-progress";
import { SearchBox } from "@/site/search-box";
import { ShortcutsDialog } from "@/site/shortcuts-dialog";
import { SITE_NAME } from "@/site/config";
import type { SearchEntry } from "@/content/search";

export function SiteHeader({ index }: { index: SearchEntry[] }) {
  const home = usePathname() === "/";

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center gap-2 border-b border-rule bg-paper/90 px-3 backdrop-blur">
      <a
        href="#content"
        className="sr-only rounded-md bg-ink px-3 py-1.5 text-sm text-white focus:not-sr-only focus:absolute focus:start-3 focus:top-2"
      >
        Skip to content
      </a>

      <NavBarToggle aria-label="Toggle navigation" className="cursor-pointer rounded-md p-2 hover:bg-plate">
        <Menu className="size-5" aria-hidden />
      </NavBarToggle>

      <Link href="/" className="display me-auto shrink-0 whitespace-nowrap text-2xl">
        {SITE_NAME}
      </Link>

      {!home && <SearchBox index={index} className="w-full max-w-xs" />}
      <SetupControl />
      <ShortcutsDialog />
      <ReadingProgress />
    </header>
  );
}
