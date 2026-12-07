"use client";

import { useState } from "react";
import { FolderKanban, Home, Inbox, Menu, Settings, X } from "lucide-react";
import { NavBarProvider, useNavBar } from "@/components/ui/navigationBar/navigationBar.contexts";
import {
  NavBar,
  NavBarSection,
  NavBarToggle,
  NavItem,
  NavLayout,
  NavMain,
} from "@/components/ui/navigationBar/navigationBar.components";

const PAGES = [
  { href: "/", label: "Home", icon: <Home />, exact: true },
  { href: "/projects", label: "Projects", icon: <FolderKanban /> },
  { href: "/inbox", label: "Inbox", icon: <Inbox /> },
  { href: "/settings", label: "Settings", icon: <Settings /> },
];

/** Anything under the provider can read the navigation's state. */
function Status() {
  const { isDesktop, desktopExpanded, mobileOpen } = useNavBar();
  return (
    <p className="mt-3 font-mono text-xs text-zinc-600">
      isDesktop={String(isDesktop)} desktopExpanded={String(desktopExpanded)} mobileOpen={String(mobileOpen)}
    </p>
  );
}

export default function Demo() {
  const [path, setPath] = useState("/projects");
  const [saved, setSaved] = useState<boolean | null>(null);
  const [remember, setRemember] = useState(true);

  return (
    // expandAt: the sidebar opens by itself at 56rem instead of 64rem.
    // rememberWide: back at that width it is what you left it, a rail or open, not always open.
    // onExpandedChange: only your clicks on the toggle, so it is the thing to persist.
    <NavBarProvider path={path} expandAt="56rem" rememberWide={remember} onExpandedChange={setSaved}>
      <header className="sticky top-0 z-40 flex h-12 items-center gap-2 border-b border-zinc-200 bg-white px-3">
        <NavBarToggle aria-label="Toggle navigation" className="cursor-pointer rounded p-1.5 hover:bg-zinc-100">
          <Menu className="size-5" />
        </NavBarToggle>
        <span className="font-semibold">Acme</span>
      </header>

      <NavLayout>
        {/* A wider rail, roomier items, and a wider panel. */}
        <NavBar
          top="3rem"
          label="Custom navigation"
          width="15rem"
          collapsedWidth="4.5rem"
          padding="0.75rem"
          className="border-r border-zinc-200 bg-white"
        >
          <NavBarSection only="mobile" className="mb-1 flex items-center justify-between">
            <span className="font-semibold">Acme</span>
            <NavBarToggle action="close" aria-label="Close navigation" className="cursor-pointer rounded p-1 hover:bg-zinc-100">
              <X className="size-5" />
            </NavBarToggle>
          </NavBarSection>

          {/* Gone when the sidebar is collapsed to icons. */}
          <NavBarSection hideWhenCollapsed className="px-3 py-1 text-xs font-medium text-zinc-500">
            Workspace
          </NavBarSection>

          {PAGES.map(({ href, label, icon, exact }) => (
            <NavItem key={href} href={href} icon={icon} exact={exact} asChild>
              <a
                href={href}
                onClick={(event) => {
                  event.preventDefault();
                  setPath(href);
                }}
              >
                {label}
              </a>
            </NavItem>
          ))}
        </NavBar>

        <NavMain className="min-w-0 flex-1 p-5 text-sm">
          <p className="max-w-prose text-zinc-600">
            The toggle was last set by hand to: {saved === null ? "nothing yet" : saved ? "expanded" : "collapsed"}. Resizing across 56rem does not
            call it.
          </p>
          <label className="mt-3 flex w-fit cursor-pointer items-center gap-2">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 accent-zinc-900" />
            <span>
              <code>rememberWide</code>
            </span>
          </label>
          <p className="mt-1 max-w-prose text-zinc-600">
            Collapse the bar to the rail while the window is wide, narrow it below 56rem, then widen it again: with this on it is still a rail.
            Off, it opens every time.
          </p>
          <Status />
        </NavMain>
      </NavLayout>
    </NavBarProvider>
  );
}
