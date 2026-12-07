import { Rich } from "@/site/rich";
import type { ApiProp } from "@/content/api";

/** A ruled list of props: name, type, default, description. */
export function PropList({ props, empty = "No props of its own." }: { props: ApiProp[]; empty?: string }) {
  if (props.length === 0) return <p className="mt-4 text-sm text-quiet">{empty}</p>;

  return (
    <ul className="mt-4 divide-y divide-rule border-y border-rule">
      {props.map((prop) => (
        <li key={prop.name} className="py-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <code className="text-sm font-semibold">
              {prop.name}
              {prop.required && (
                <abbr title="Required" className="ms-0.5 text-signal no-underline">
                  *
                </abbr>
              )}
            </code>
            <code className="text-xs break-words text-quiet">{prop.type}</code>
            {prop.default && (
              <span className="text-xs text-quiet">
                default{" "}
                {/* A default can be a sentence with code in it: "follows the window size (see `expandAt`)". */}
                {prop.default.includes("`") ? <Rich text={prop.default} /> : <code className="text-ink">{prop.default}</code>}
              </span>
            )}
          </div>
          {prop.description && (
            <p className="prose-doc mt-1 text-[0.9rem]">
              <Rich text={prop.description} />
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
