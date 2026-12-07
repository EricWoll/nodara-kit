"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavBar, NavBarToggle, NavGroup, NavItem } from "@/components/ui/navigationBar/navigationBar.components";
import { NavBarProvider, useNavBar, useNavItem } from "@/components/ui/navigationBar/navigationBar.contexts";

// Once, above both the header's toggle and the <NavBar>. The route comes from
// your router, so the navigation never guesses it.
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <NavBarProvider path={usePathname()} onExpandedChange={(expanded) => localStorage.setItem("nav", String(expanded))}>
      <Header />
      <NavBar label="Documentation">
        <NavGroup label="Guides" base="/guides">
          <NavItem href="/guides/start" asChild>
            <Link href="/guides/start">Getting started</Link>
          </NavItem>
        </NavGroup>
      </NavBar>
      {children}
    </NavBarProvider>
  );
}

// Anything under the provider reads and drives the same state as the toggle.
function Header() {
  const { isDesktop, isOpen, location } = useNavBar();

  return (
    <header>
      <NavBarToggle aria-label="Toggle navigation">Menu</NavBarToggle>
      <span>
        {location.pathname} · {isDesktop ? "sidebar" : "drawer"} {isOpen ? "open" : "closed"}
      </span>
    </header>
  );
}

// A link component of your own, with the same active-route logic as <NavItem>.
export function Tab({ href, children }: { href: string; children: React.ReactNode }) {
  const { isActive, select } = useNavItem(href);

  return (
    <Link href={href} aria-current={isActive ? "page" : undefined} onClick={select}>
      {children}
    </Link>
  );
}
