"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

// Use case: a settings screen. The tab lives in state, so a "Save" in one panel
// can send you to the next, and an error can send you to the panel that has it.
export default function Demo() {
  const [tab, setTab] = useState("profile");
  const [name, setName] = useState("Ada Lovelace");
  const [digest, setDigest] = useState(true);

  return (
    <Tabs value={tab} onValueChange={setTab} className="w-full max-w-lg rounded-md bg-white p-5">
      <TabsList aria-label="Account settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="space-y-3 pt-4">
        <label className="block">
          <span className="text-zinc-600">Display name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border border-zinc-300 px-2 py-1.5"
          />
        </label>
        <button
          type="button"
          onClick={() => setTab("notifications")}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700"
        >
          Save and continue
        </button>
      </TabsContent>

      <TabsContent value="notifications" className="space-y-3 pt-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={digest} onChange={(e) => setDigest(e.target.checked)} />
          Email me a weekly digest, {name.split(" ")[0]}
        </label>
      </TabsContent>
    </Tabs>
  );
}
