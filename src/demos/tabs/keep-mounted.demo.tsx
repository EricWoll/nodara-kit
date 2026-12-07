"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";

export default function Demo() {
  return (
    <Tabs defaultValue="draft" className="w-full max-w-md rounded-md bg-white p-4">
      <TabsList aria-label="Message">
        <TabsTrigger value="draft">Draft</TabsTrigger>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="archived" disabled>
          Archived
        </TabsTrigger>
      </TabsList>

      {/* Hidden, not unmounted: what you typed is still here when you come back. */}
      <TabsContent value="draft" keepMounted className="pt-4">
        <label className="block text-zinc-600" htmlFor="tabs-draft">
          Type something, switch tabs, switch back.
        </label>
        <textarea
          id="tabs-draft"
          rows={3}
          className="mt-2 w-full rounded-md border border-zinc-300 p-2"
        />
      </TabsContent>
      <TabsContent value="preview" className="pt-4">
        Without <code>keepMounted</code> this panel leaves the DOM when you go back to the draft.
      </TabsContent>
    </Tabs>
  );
}
