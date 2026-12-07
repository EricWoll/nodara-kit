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
  const [path, setPath] = useState("/");

  return (
    <div className="min-h-dvh bg-zinc-100">
      <NavBarProvider path={path}>
        <header className="sticky top-0 z-40 flex h-12 items-center gap-2 bg-zinc-100 px-3">
          <NavBarToggle aria-label="Toggle navigation" className="cursor-pointer rounded p-1.5 hover:bg-zinc-200">
            <Menu className="size-5" />
          </NavBarToggle>
          <span className="font-semibold">Acme</span>
        </header>

        <NavLayout>
          {/* floating: a panel set in from the edges by `inset`, with rounded corners.
              mobileTop="page": on a phone the drawer covers the header, from the top of the page. */}
          <NavBar top="3rem" label="Floating navigation" floating inset="0.75rem" mobileTop="page" width="12rem" className="bg-white">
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
            <p className="max-w-prose text-zinc-600">
              The panel floats 0.75rem from the window edges and from the header. Shrink the window and open the drawer: it now covers the
              header.
            </p>
          </NavMain>
        </NavLayout>
      </NavBarProvider>
    </div>
  );
}
