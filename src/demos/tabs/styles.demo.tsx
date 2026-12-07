"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

// The state is a data attribute, so any look is a few classes. The defaults use
// `data-[orientation=horizontal]:` variants, so an override uses the same ones.
const SEGMENT =
  "data-[orientation=horizontal]:mb-0 data-[orientation=horizontal]:rounded-md data-[orientation=horizontal]:border-b-0 " +
  "data-[state=active]:bg-white data-[state=active]:shadow-sm";
const UNDERLINE =
  "data-[orientation=horizontal]:data-[state=active]:border-blue-600 data-[state=active]:text-blue-700";
const OUTLINE =
  "data-[orientation=horizontal]:mb-0 data-[orientation=horizontal]:rounded-full data-[orientation=horizontal]:border " +
  "data-[orientation=horizontal]:data-[state=active]:border-zinc-900";

export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-5">
      <Tabs defaultValue="a">
        <TabsList aria-label="Segmented" className="w-fit rounded-lg bg-zinc-200 p-1">
          <TabsTrigger value="a" className={SEGMENT}>Day</TabsTrigger>
          <TabsTrigger value="b" className={SEGMENT}>Week</TabsTrigger>
          <TabsTrigger value="c" className={SEGMENT}>Month</TabsTrigger>
        </TabsList>
      </Tabs>

      <Tabs defaultValue="a">
        <TabsList aria-label="Underline" className="gap-3">
          <TabsTrigger value="a" className={UNDERLINE}>Overview</TabsTrigger>
          <TabsTrigger value="b" className={UNDERLINE}>Activity</TabsTrigger>
          <TabsTrigger value="c" className={UNDERLINE}>Settings</TabsTrigger>
        </TabsList>
      </Tabs>

      <Tabs defaultValue="a">
        <TabsList aria-label="Outline">
          <TabsTrigger value="a" className={OUTLINE}>All</TabsTrigger>
          <TabsTrigger value="b" className={OUTLINE}>Open</TabsTrigger>
          <TabsTrigger value="c" className={OUTLINE}>Closed</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
