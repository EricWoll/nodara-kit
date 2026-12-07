import type { ComponentProps } from "react";
import { cn } from "@/lib/tools/cn.tools";

// Every part in this library does this: its own classes first, yours last,
// so what you pass wins wherever the two set the same property.
export function Badge({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} className={cn("rounded bg-zinc-100 px-2 py-0.5 text-xs", className)} />;
}

export function Example() {
  // "bg-zinc-100" is replaced by "bg-blue-100". The rest stays.
  return <Badge className="bg-blue-100 text-blue-900">New</Badge>;
}
