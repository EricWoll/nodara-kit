import Link from "next/link";
import { SetupText } from "@/site/setup-html";
import { REGISTRIES, addressOf, registrySummary } from "@/content/registry";

/** The six registries: what an item is, how many there are, where the CLI puts them. */
export function RegistryTable() {
  return (
    <div className="mt-5 overflow-x-auto rounded-md border border-rule bg-white">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-rule bg-plate text-xs text-quiet">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">Registry</th>
            <th scope="col" className="px-3 py-2 font-medium">Items</th>
            <th scope="col" className="px-3 py-2 font-medium">One item is</th>
            <th scope="col" className="px-3 py-2 font-medium">Goes to</th>
            <th scope="col" className="px-3 py-2 font-medium">For example</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {REGISTRIES.map((r) => {
            const { count, example } = registrySummary(r.id);
            return (
              <tr key={r.id} className="align-top">
                <th scope="row" className="px-3 py-2 font-medium">
                  <Link href={r.href} className="text-signal underline underline-offset-4">
                    {r.id}
                  </Link>
                </th>
                <td className="px-3 py-2 tabular-nums">{count || "none yet"}</td>
                <td className="px-3 py-2">{r.holds}</td>
                <td className="px-3 py-2 font-mono text-xs">{r.lands}</td>
                <td className="px-3 py-2 font-mono text-xs">{example ? <SetupText text={addressOf(example)} /> : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
