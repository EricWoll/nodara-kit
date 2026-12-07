"use client";

import { useState } from "react";

import { Breadcrumb, breadcrumbsFromPath } from "@/components/ui/breadcrumb/breadcrumb.components";

export default function Demo() {
  const [path, setPath] = useState("/docs/getting-started/install-with-npm");

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1 block text-zinc-500">A URL path (try /blog/2025/my-first-post or /docs/api)</span>
        <input
          value={path}
          onChange={(event) => setPath(event.target.value)}
          className="w-full max-w-md rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-mono text-sm"
        />
      </label>

      <Breadcrumb
        // In an app, use your router's pathname: breadcrumbsFromPath(useLocation().pathname, …) in React Router,
        // breadcrumbsFromPath(usePathname(), …) in Next.js.
        items={breadcrumbsFromPath(path, {
          // Better names than the URL gives, by full path or by segment.
          labels: { "/docs": "Documentation", api: "API reference" },
          home: "Start",
        })}
        onItemClick={(_item, _index, event) => event.preventDefault()}
      />
    </div>
  );
}
