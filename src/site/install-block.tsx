import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible/collapsible.components";
import { REGISTRY_NAME } from "@/site/registry-config";
import { installOf, urlOf } from "@/content/registry";
import type { ComponentDoc } from "@/content/types";
import { Rich } from "@/site/rich";
import { ShadcnCommand } from "@/site/install-command";

/** What each of the three file types is called in `components.json`: where the CLI puts it. */
const ALIAS: Record<string, string> = {
  "registry:ui": "ui",
  "registry:hook": "hooks",
  "registry:lib": "lib",
};

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="contents">
      <dt className="pt-1 text-quiet">{label}</dt>
      <dd className="prose-doc min-w-0 pb-1">{children}</dd>
    </div>
  );
}

/**
 * How to get what a page documents into a project: the `shadcn add` command, what else it brings, and the files.
 * Everything here is read from the registries' own scan, so it is what the CLI will do.
 */
export function InstallBlock({ doc }: { doc: ComponentDoc }) {
  const install = installOf(doc);
  if (!install) return null;

  const { item, also, packages, sharedWith } = install;
  const shared = sharedWith.slice(0, 4).map((d) => `\`${d.name}\``);

  return (
    <section id="install" className="mt-10 scroll-mt-20">
      <h2 className="h2 text-3xl">Install</h2>
      <p className="prose-doc mt-2 mb-4">
        <Rich
          text={
            sharedWith.length > 0
              ? `\`${doc.name}\` is part of \`${item.name}\`, one item of the \`${item.registry}\` registry, so you get it with ${shared.join(", ")}${sharedWith.length > shared.length ? ` and ${sharedWith.length - shared.length} more` : ""}. Add it to a project that already uses the shadcn CLI:`
              : `\`${doc.name}\` is the \`${item.name}\` item of the \`${item.registry}\` registry. Add it to a project that already uses the shadcn CLI:`
          }
        />
      </p>
      <ShadcnCommand add={urlOf(item)} />

      <dl className="mt-5 grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-x-6 text-sm sm:grid-cols-[6.5rem_minmax(0,1fr)]">
        <Row label="Also adds">
          {also.length === 0 ? (
            <span className="text-quiet">
              Nothing. It imports no other part of the library.
            </span>
          ) : (
            also.map((a, i) => (
              <span key={a.key}>
                {i > 0 && ", "}
                {a.href ? (
                  <Link
                    href={a.href}
                    className="text-signal underline underline-offset-4"
                  >
                    {a.label}
                  </Link>
                ) : (
                  a.label
                )}
              </span>
            ))
          )}
        </Row>
        {packages.length > 0 && (
          <Row label="Packages">
            {packages.map((p, i) => (
              <span key={p}>
                {i > 0 && ", "}
                <code>{p}</code>
              </span>
            ))}
            <span className="text-quiet"> are installed for you.</span>
          </Row>
        )}
      </dl>

      {/* <Collapsible className="group mt-3 max-w-3xl text-sm">
        <CollapsibleTrigger className="flex items-center gap-1 rounded py-1 text-quiet outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-signal">
          <ChevronRight
            aria-hidden
            className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-90 motion-reduce:transition-none"
          />
          {item.files.length} {item.files.length === 1 ? "file" : "files"}, and
          without the <code>{REGISTRY_NAME}</code> namespace
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="prose-doc mt-2">
            <Rich
              text={`The files of \`${item.name}\`, with the default aliases. They land where the \`${ALIAS[item.type]}\` alias in your \`components.json\` points, in the same sub-folders:`}
            />
          </p>
          <ul className="mt-2 space-y-1 font-mono text-xs">
            {item.files.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="prose-doc mt-4 mb-2">
            Without <code>{REGISTRY_NAME}</code> in your{" "}
            <code>components.json</code>, give the CLI the URL of the item:
          </p>
          <ShadcnCommand add={urlOf(item)} />
        </CollapsibleContent>
      </Collapsible> */}
    </section>
  );
}
