"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavLayout, NavMain } from "@/components/ui/navigationBar/navigationBar.components";
import { BreadcrumbProvider } from "@/components/ui/breadcrumb/breadcrumb.contexts";
import { Toaster } from "@/components/ui/toast/toast.components";
import { NavBarProvider } from "@/components/ui/navigationBar/navigationBar.contexts";
import { SiteHeader } from "@/site/header";
import { SideNav, type NavGroupSpec, type NavLink } from "@/site/side-nav";
import type { SearchEntry } from "@/content/search";

/**
 * The page frame. It is made of the components it documents: NavBar for the
 * sidebar, Autocomplete for search, Dialog for the shortcuts, Progress for the
 * reading line, Drawer for the contents on small screens.
 */
export function Shell({
  index,
  top,
  groups,
  children,
}: {
  index: SearchEntry[];
  top: NavLink[];
  groups: NavGroupSpec[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <NavBarProvider path={pathname}>
      <BreadcrumbProvider linkComponent={Link}>
      <SiteHeader index={index} />
      <NavLayout>
        <SideNav top={top} groups={groups} />
        <NavMain id="content" className="min-w-0 flex-1">
          {children}
        </NavMain>
      </NavLayout>
      {/* Every `toast()` on this site, including the demos', is drawn by this one. */}
      <Toaster position="bottom-right" closeButton />
      </BreadcrumbProvider>
    </NavBarProvider>
  );
}
