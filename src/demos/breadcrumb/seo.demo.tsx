"use client";

import {
  Breadcrumb,
  breadcrumbJsonLd,
  type BreadcrumbItemData,
} from "@/components/ui/breadcrumb/breadcrumb.components";

const ITEMS: BreadcrumbItemData[] = [
  { label: "Home", href: "/" },
  { label: "Recipes", href: "/recipes" },
  { label: "Sourdough bread", href: "/recipes/sourdough-bread" },
];

export default function Demo() {
  return (
    <div className="space-y-4">
      {/* structuredData adds a <script type="application/ld+json"> beside the nav. */}
      <Breadcrumb
        items={ITEMS}
        structuredData={{ baseUrl: "https://example.com" }}
        onItemClick={(_item, _index, event) => event.preventDefault()}
      />

      <p className="text-sm text-zinc-500">
        What search engines read (also available as <code>breadcrumbJsonLd()</code> for your page&apos;s{" "}
        <code>&lt;head&gt;</code>):
      </p>
      <pre className="overflow-x-auto rounded-md bg-white p-3 text-xs leading-relaxed">
        {JSON.stringify(breadcrumbJsonLd(ITEMS, { baseUrl: "https://example.com" }), null, 2)}
      </pre>
    </div>
  );
}
