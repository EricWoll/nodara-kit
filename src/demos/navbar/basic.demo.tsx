"use client";

import { useState } from "react";
import { Home, Inbox, Menu, Settings, X } from "lucide-react";
import { NavBarProvider } from "@/components/ui/navigationBar/navigationBar.contexts";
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
  { href: "/inbox", label: "Inbox", icon: <Inbox /> },
  { href: "/settings", label: "Settings", icon: <Settings /> },
];

export default function Demo() {
  // Your router gives you this. Here the links just set it.
  const [path, setPath] = useState("/inbox");

  return (
    <NavBarProvider path={path}>
      <header className="sticky top-0 z-40 flex h-12 items-center gap-2 border-b border-zinc-200 bg-white px-3">
        <NavBarToggle aria-label="Toggle navigation" className="cursor-pointer rounded p-1.5 hover:bg-zinc-100">
          <Menu className="size-5" />
        </NavBarToggle>
        <span className="font-semibold">Acme</span>
      </header>

      <NavLayout>
        {/* `top` is the header's height: the nav starts under it. */}
        <NavBar top="3rem" label="Demo navigation" width="12rem" className="border-r border-zinc-200 bg-white">
          {/* Only exists in the phone drawer. */}
          <NavBarSection only="mobile" className="mb-1 flex items-center justify-between">
            <span className="font-semibold">Acme</span>
            <NavBarToggle action="close" aria-label="Close navigation" className="cursor-pointer rounded p-1 hover:bg-zinc-100">
              <X className="size-5" />
            </NavBarToggle>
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
          <h1 className="text-lg font-semibold">{PAGES.find((p) => p.href === path)?.label}</h1>
          <p className="mt-2 max-w-prose text-zinc-600">
            Drag the window width above. Below 768px the navigation is a drawer. From there up to 1024px it is an icon rail. Wider, it expands
            by itself. The button in the header still works at every size.
          </p>
        </NavMain>
      </NavLayout>
    </NavBarProvider>
  );
}
