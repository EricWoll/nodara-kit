"use client";

import { useState } from "react";
import { BookOpen, FileText, Library, Menu, Users, X } from "lucide-react";
import { NavBarProvider } from "@/components/ui/navigationBar/navigationBar.contexts";
import {
  NavBar,
  NavBarSection,
  NavBarToggle,
  NavGroup,
  NavItem,
  NavLayout,
  NavMain,
} from "@/components/ui/navigationBar/navigationBar.components";

const GROUPS = [
  {
    label: "Guides",
    base: "/guides",
    icon: <BookOpen />,
    pages: ["Getting started", "Installing", "Theming", "Forms", "Accessibility", "Testing", "Migrating"],
  },
  {
    label: "Reference",
    base: "/reference",
    icon: <Library />,
    pages: ["Components", "Hooks", "Tools", "Contexts", "Tokens", "Changelog"],
  },
  {
    label: "Team",
    base: "/team",
    icon: <Users />,
    pages: ["People", "Roles", "Billing", "Audit log", "Security"],
  },
];

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

export default function Demo() {
  // Your router gives you this. Here the links just set it.
  const [path, setPath] = useState("/guides/theming");

  return (
    <NavBarProvider path={path}>
      <header className="sticky top-0 z-40 flex h-12 items-center gap-2 border-b border-zinc-200 bg-white px-3">
        <NavBarToggle aria-label="Toggle navigation" className="cursor-pointer rounded p-1.5 hover:bg-zinc-100">
          <Menu className="size-5" />
        </NavBarToggle>
        <span className="font-semibold">Acme docs</span>
      </header>

      <NavLayout>
        <NavBar top="3rem" label="Demo navigation" width="14rem" className="border-r border-zinc-200 bg-white">
          <NavBarSection only="mobile" className="mb-1 flex items-center justify-between">
            <span className="font-semibold">Acme docs</span>
            <NavBarToggle action="close" aria-label="Close navigation" className="cursor-pointer rounded p-1 hover:bg-zinc-100">
              <X className="size-5" />
            </NavBarToggle>
          </NavBarSection>

          {/*
            `base` is how a group knows the page is its own: it starts open, even in the HTML from the
            server, and opens when you navigate into it. Close one by hand and it stays closed while you
            move around inside it. The links are more than the window is tall, so the bar scrolls, and the
            link of the page you are on scrolls into view by itself. Collapse the bar to the rail and each
            group is its icon: a click opens its links in a popover.
          */}
          {GROUPS.map((group) => (
            <NavGroup key={group.base} label={group.label} icon={group.icon} base={group.base}>
              {group.pages.map((page) => {
                const href = `${group.base}/${slug(page)}`;
                return (
                  <NavItem key={href} href={href} icon={<FileText />} asChild>
                    <a
                      href={href}
                      onClick={(event) => {
                        event.preventDefault();
                        setPath(href);
                      }}
                    >
                      {page}
                    </a>
                  </NavItem>
                );
              })}
            </NavGroup>
          ))}
        </NavBar>

        <NavMain className="min-w-0 flex-1 p-5 text-sm">
          <h1 className="text-lg font-semibold">{path}</h1>
          <p className="mt-2 max-w-prose text-zinc-600">
            Open and close the groups. Make the frame shorter than the list, then scroll the bar: only it moves. Try the other two groups, then come back. Use the button in the header to collapse the bar to its icons, and click a group.
          </p>
          <button
            type="button"
            onClick={() => setPath("/team/audit-log")}
            className="mt-3 cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
          >
            Go to Audit log
          </button>
        </NavMain>
      </NavLayout>
    </NavBarProvider>
  );
}
