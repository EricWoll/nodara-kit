"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger, useTabs } from "@/components/ui/tabs/tabs.components";

// Next and previous buttons for the tabs they sit in.
function Stepper({ order }: { order: string[] }) {
  const { value, setValue } = useTabs();
  const at = order.indexOf(value);

  return (
    <div>
      <button type="button" disabled={at <= 0} onClick={() => setValue(order[at - 1]!)}>
        Back
      </button>
      <button type="button" disabled={at === order.length - 1} onClick={() => setValue(order[at + 1]!)}>
        Next
      </button>
    </div>
  );
}

export function Wizard() {
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Steps">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="plan">Plan</TabsTrigger>
        <TabsTrigger value="done">Done</TabsTrigger>
      </TabsList>
      <TabsContent value="account">Who are you?</TabsContent>
      <TabsContent value="plan">What do you need?</TabsContent>
      <TabsContent value="done">That&apos;s it.</TabsContent>
      <Stepper order={["account", "plan", "done"]} />
    </Tabs>
  );
}
