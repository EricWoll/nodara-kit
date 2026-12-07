"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger, useCollapsible } from "@/components/ui/collapsible/collapsible.components";

// A trigger that says what it will do next.
function Label({ more, less }: { more: string; less: string }) {
  const { open } = useCollapsible();

  return <>{open ? less : more}</>;
}

// A button at the end of a long section that folds it away again.
// Focus goes back to the trigger on its own, so it is never lost.
function FoldAway() {
  const { setOpen } = useCollapsible();

  return (
    <button type="button" onClick={() => setOpen(false)}>
      Close
    </button>
  );
}

export function Article() {
  return (
    <Collapsible>
      <CollapsibleTrigger>
        <Label more="Read more" less="Read less" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p>The rest of the article…</p>
        <FoldAway />
      </CollapsibleContent>
    </Collapsible>
  );
}
