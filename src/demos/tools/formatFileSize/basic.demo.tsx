"use client";

import { useState } from "react";

import { formatFileSize } from "@/lib/tools/files.tools";

export default function Demo() {
  // A slider from 1 byte to a terabyte, on a log scale: the interesting sizes are far apart.
  const [position, setPosition] = useState(62);
  const [base, setBase] = useState<1000 | 1024>(1024);
  const [digits, setDigits] = useState(1);
  const [locale, setLocale] = useState("en");

  const bytes = Math.round(10 ** (position / 10));
  const field = "rounded-md border border-rule bg-white px-2 py-1";

  return (
    <div className="flex flex-col gap-4 text-sm">
      <label className="flex flex-col gap-1">
        <span className="text-quiet">
          {bytes.toLocaleString("en")} bytes
        </span>
        <input type="range" min={0} max={120} value={position} onChange={(event) => setPosition(Number(event.target.value))} className="max-w-md" />
      </label>

      <div className="flex flex-wrap gap-x-4 gap-y-3">
        <label className="flex flex-col gap-1">
          <span className="text-quiet">base</span>
          <select value={base} onChange={(event) => setBase(Number(event.target.value) as 1000 | 1024)} className={field}>
            <option value={1024}>1024</option>
            <option value={1000}>1000</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-quiet">digits</span>
          <select value={digits} onChange={(event) => setDigits(Number(event.target.value))} className={field}>
            {[0, 1, 2, 3].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-quiet">locale</span>
          <select value={locale} onChange={(event) => setLocale(event.target.value)} className={field}>
            {["en", "de", "fr", "ar-EG", "hi"].map((tag) => (
              <option key={tag}>{tag}</option>
            ))}
          </select>
        </label>
      </div>

      <output className="text-2xl font-medium tabular-nums">{formatFileSize(bytes, { base, digits, locale })}</output>
    </div>
  );
}
