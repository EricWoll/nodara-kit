"use client";

import { useMemo, useState } from "react";
import { SearchBar } from "@/components/ui/searchBar/searchBar.components";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/tabs.components";
import { HighlightedHtml } from "@/site/highlighted-html";
import { PropList } from "@/site/prop-list";
import { Rich } from "@/site/rich";
import type { ApiPart, ApiProp } from "@/content/api";

/** A part, with its signature already highlighted: that is done on the server (`ApiReference`), and this is a client component. */
export type ApiPartView = ApiPart & { signatureHtml?: string };

const filterProps = (props: ApiProp[], needle: string) =>
  needle ? props.filter((p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)) : props;

/**
 * Every part's props. The filter searches all of them, and the tabs show how many matched.
 */
export function PropsReference({ parts }: { parts: ApiPartView[] }) {
  const [filter, setFilter] = useState("");
  const [picked, setPicked] = useState(parts[0]?.name ?? "");

  const needle = filter.trim().toLowerCase();

  // A page with a handful of props has nothing to filter.
  const total = parts.reduce((n, part) => n + part.props.length + part.returns.length, 0);

  const shown = useMemo(
    () => parts.map((part) => ({ ...part, props: filterProps(part.props, needle), returns: filterProps(part.returns, needle) })),
    [parts, needle],
  );

  const count = (part: (typeof shown)[number]) => part.props.length + part.returns.length;

  // If the tab you are on has no matches, show the first one that does.
  const active = shown.find((p) => p.name === picked && (count(p) > 0 || !needle))
    ? picked
    : (shown.find((p) => count(p) > 0)?.name ?? picked);

  const body = (part: (typeof shown)[number]) => (
    <>
      {part.signatureHtml && <HighlightedHtml html={part.signatureHtml} className="overflow-hidden rounded-md border border-rule" />}
      {part.description && (
        <p className="prose-doc mt-3 text-[0.95rem]">
          <Rich text={part.description} />
        </p>
      )}
      {part.native && (
        <p className="mt-2 text-sm text-quiet">
          Also takes every native <code className="font-mono text-ink">&lt;{part.native}&gt;</code> prop.
        </p>
      )}
      {part.extendsFrom.length > 0 && (
        <p className="mt-2 text-sm text-quiet">
          Builds on <code className="font-mono text-ink">{part.extendsFrom.join(", ")}</code>.
        </p>
      )}

      {/* A function with no options and no described result has only its signature and its description. */}
      {(part.props.length > 0 || (!part.signature && part.returns.length === 0) || needle) && (
        <>
          {part.signature && part.props.length > 0 && <h3 className="mt-5 text-sm font-semibold">Options</h3>}
          <PropList props={part.props} empty={needle ? "No props match." : "No props of its own."} />
        </>
      )}
      {part.returns.length > 0 && (
        <>
          <h3 className="mt-5 text-sm font-semibold">Returns</h3>
          <PropList props={part.returns} />
        </>
      )}
    </>
  );

  return (
    <div>
      {total > 8 && (
        <SearchBar
          aria-label="Filter props"
          placeholder="Filter props by name or description"
          searchOn="change"
          debounce={120}
          onSearch={setFilter}
          onClear={() => setFilter("")}
          className="h-9 max-w-md border-rule"
        />
      )}

      {shown.length === 1 ? (
        <div className={total > 8 ? "mt-4" : undefined}>{body(shown[0]!)}</div>
      ) : (
        <Tabs value={active} onValueChange={setPicked} className="mt-4">
          <TabsList aria-label="Parts" className="overflow-x-auto">
            {shown.map((part) => (
              <TabsTrigger key={part.name} value={part.name} className="font-mono text-[0.8125rem]">
                {part.name}
                {needle && <span className="ms-1.5 text-xs text-quiet">{count(part)}</span>}
              </TabsTrigger>
            ))}
          </TabsList>

          {shown.map((part) => (
            <TabsContent key={part.name} value={part.name} className="pt-4">
              {body(part)}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
