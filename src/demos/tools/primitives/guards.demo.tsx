"use client";

import { asArray, asString, isRecord } from "@/lib/tools/primitives.tools";

const VALUES: [label: string, value: unknown][] = [
  ["null", null],
  ["undefined", undefined],
  ['"text"', "text"],
  ['""', ""],
  ["42", 42],
  ["[1, 2]", [1, 2]],
  ["{ a: 1 }", { a: 1 }],
  ["new Date()", new Date(0)],
];

const show = (value: unknown) => JSON.stringify(value) ?? "undefined";

export default function Demo() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-96 border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-300">
            <th className="py-2 pr-4 font-medium">value</th>
            <th className="py-2 pr-4 font-medium">isRecord</th>
            <th className="py-2 pr-4 font-medium">asString</th>
            <th className="py-2 font-medium">asArray</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {VALUES.map(([label, value]) => (
            <tr key={label} className="border-b border-zinc-200">
              <td className="py-1.5 pr-4">{label}</td>
              <td className="py-1.5 pr-4">{String(isRecord(value))}</td>
              <td className="py-1.5 pr-4">{show(asString(value))}</td>
              <td className="py-1.5">{show(asArray(value))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
