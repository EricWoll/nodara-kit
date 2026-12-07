"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

export default function Demo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md rounded-md bg-white p-4">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-4">
        Name, email and password.
      </TabsContent>
      <TabsContent value="billing" className="pt-4">
        Plan, invoices and payment method.
      </TabsContent>
      <TabsContent value="team" className="pt-4">
        Who can see what.
      </TabsContent>
    </Tabs>
  );
}
