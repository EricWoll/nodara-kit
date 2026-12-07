"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";
import { cn } from "@/lib/tools/cn.tools";
import { createPreference } from "@/site/preference";

/**
 * The components work in any React app. What differs between a React app (with React Router, say) and a Next.js
 * one (App Router) is small: the router's `Link` and how the current route is read, the alias setup, and where the
 * client boundary goes. Those places show both, in tabs, and the choice is shared by every pair on the page and kept
 * in this browser. Everything else on the site is written once, for both.
 */
export type Framework = "react" | "next";

const framework = createPreference<Framework>({
  key: "framework",
  initial: "react",
  parse: (saved) => (saved === "react" || saved === "next" ? saved : null),
});

export const useFramework = framework.use;

/**
 * The same thing for each framework, one shown at a time. Both are rendered by the server and sent with the page, so
 * the one that isn't shown is only hidden: the tabs switch with no wait.
 */
export function FrameworkTabs({
  react,
  next,
  className,
  listClassName,
}: {
  react: ReactNode;
  next: ReactNode;
  className?: string;
  listClassName?: string;
}) {
  const current = useFramework();

  return (
    <Tabs value={current} onValueChange={(value) => framework.set(value as Framework)} className={className}>
      <TabsList aria-label="Framework" className={cn("mb-3", listClassName)}>
        <TabsTrigger value="react">React</TabsTrigger>
        <TabsTrigger value="next">Next.js</TabsTrigger>
      </TabsList>
      <TabsContent value="react" keepMounted>
        {react}
      </TabsContent>
      <TabsContent value="next" keepMounted>
        {next}
      </TabsContent>
    </Tabs>
  );
}
