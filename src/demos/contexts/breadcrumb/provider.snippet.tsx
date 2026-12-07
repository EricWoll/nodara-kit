"use client";

import Link from "next/link";
import { Breadcrumb, BreadcrumbProvider, useBreadcrumbDefaults } from "@/components/ui/breadcrumb/breadcrumb.components";

// Once, in your layout. Every <Breadcrumb> below picks these up, and a prop
// on a single <Breadcrumb> still wins.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <BreadcrumbProvider linkComponent={Link} separator="slash" baseUrl="https://example.com">
      {children}
    </BreadcrumbProvider>
  );
}

// Your own component can read the same defaults, so it matches the rest.
export function PageHeader({ title }: { title: string }) {
  const { baseUrl } = useBreadcrumbDefaults();

  return (
    <header>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: title }]} />
      <h1>{title}</h1>
      <small>{baseUrl}</small>
    </header>
  );
}
