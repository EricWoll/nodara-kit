"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

export default function Demo() {
  return (
    <Tabs defaultValue="a" activationMode="manual" className="w-full max-w-md rounded-md bg-white p-4">
      <TabsList aria-label="Manual activation">
        <TabsTrigger value="a">Heavy</TabsTrigger>
        <TabsTrigger value="b">Heavier</TabsTrigger>
        <TabsTrigger value="c">Heaviest</TabsTrigger>
      </TabsList>
      <TabsContent value="a" className="pt-4">Arrow keys only move focus here.</TabsContent>
      <TabsContent value="b" className="pt-4">Press Enter or Space to open a panel.</TabsContent>
      <TabsContent value="c" className="pt-4">Good when switching is expensive.</TabsContent>
    </Tabs>
  );
}
