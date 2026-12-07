"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

export default function Demo() {
  const [tab, setTab] = useState("one");

  return (
    <div className="w-full max-w-md space-y-3">
      <Tabs value={tab} onValueChange={setTab} className="rounded-md bg-white p-4">
        <TabsList aria-label="Controlled">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
          <TabsTrigger value="three">Three</TabsTrigger>
        </TabsList>
        <TabsContent value="one" className="pt-4">First panel.</TabsContent>
        <TabsContent value="two" className="pt-4">Second panel.</TabsContent>
        <TabsContent value="three" className="pt-4">Third panel.</TabsContent>
      </Tabs>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("three")}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 hover:bg-zinc-50"
        >
          Jump to three
        </button>
        <span className="text-zinc-600">
          tab: <code className="rounded bg-white px-1">{tab}</code>
        </span>
      </div>
    </div>
  );
}
