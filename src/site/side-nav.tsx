"use client";

import Link from "next/link";
import { NavBar, NavGroup, NavItem } from "@/components/ui/navigationBar/navigationBar.components";
import { HEADER_HEIGHT } from "@/site/config";
import { ICONS, type IconName } from "@/site/icons";

export interface NavLink {
  href: string;
  label: string;
  icon: IconName;
  /** Active only on this exact path. The default is for `/` alone. */
  exact?: boolean;
}

export interface NavGroupSpec {
  label: string;
  /** The route its pages are under: the group opens when you are on one of them. */
  base: string;
  icon: IconName;
  links: NavLink[];
}

export function SideNav({ top, groups }: { top: NavLink[]; groups: NavGroupSpec[] }) {
  const render = ({ href, label, icon, exact = href === "/" }: NavLink) => {
    const Icon = ICONS[icon];
    return (
      <NavItem key={href} href={href} exact={exact} icon={<Icon />} asChild>
        <Link href={href}>{label}</Link>
      </NavItem>
    );
  };

  return (
    <NavBar
      top={HEADER_HEIGHT}
      label="Documentation"
      width="16.5rem"
      collapsedWidth="3.75rem"
      className="border-r border-rule bg-paper [scrollbar-color:var(--color-rule)_transparent]"
    >
      {top.map(render)}

      {groups.map((group) => {
        const Icon = ICONS[group.icon];
        return (
          <NavGroup key={group.base} label={group.label} icon={<Icon />} base={group.base}>
            {group.links.map(render)}
          </NavGroup>
        );
      })}
    </NavBar>
  );
}
