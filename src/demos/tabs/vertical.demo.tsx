"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

export default function Demo() {
  return (
    <Tabs
      defaultValue="profile"
      orientation="vertical"
      className="flex w-full max-w-lg gap-4 rounded-md bg-white p-4"
    >
      {/* Up and Down arrows move now, not Left and Right. */}
      <TabsList aria-label="Preferences" className="w-32 shrink-0">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="alerts">Alerts</TabsTrigger>
        <TabsTrigger value="keys">API keys</TabsTrigger>
      </TabsList>
      <div className="min-w-0 flex-1">
        <TabsContent value="profile">Your public name and avatar.</TabsContent>
        <TabsContent value="alerts">What we email you about.</TabsContent>
        <TabsContent value="keys">Tokens for scripts and CI.</TabsContent>
      </div>
    </Tabs>
  );
}
