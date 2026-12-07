"use client";

import { useMemo, useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";
import {
  Toaster,
  createToast,
  createToastStore,
  type ToastPosition,
  type ToasterProps,
} from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

const POSITIONS = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"].map((value) => ({
  value,
  label: value.replace("-", " "),
}));

const LAYOUTS = [
  { value: "stack", label: "Stack (spreads on hover)" },
  { value: "list", label: "List (always spread)" },
];

const OVERFLOW = [
  { value: "evict", label: "Push out the oldest" },
  { value: "queue", label: "Queue the new ones" },
];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-700">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

let count = 0;

export default function Demo() {
  // Its own store, so this Toaster's settings don't touch the site's.
  const { store, toast } = useMemo(() => {
    const store = createToastStore();
    return { store, toast: createToast(store) };
  }, []);

  const [position, setPosition] = useState<ToastPosition>("bottom-right");
  const [layout, setLayout] = useState<NonNullable<ToasterProps["layout"]>>("stack");
  const [overflow, setOverflow] = useState<NonNullable<ToasterProps["overflow"]>>("evict");
  const [dark, setDark] = useState(false);
  const [rich, setRich] = useState(false);
  const [progress, setProgress] = useState(true);
  const [close, setClose] = useState(false);

  function fire() {
    count += 1;
    const kinds = [toast.success, toast.error, toast.info, toast.warning, toast] as const;
    kinds[count % kinds.length](`Notification ${count}`, { description: count % 2 ? "With a short description." : undefined });
  }

  return (
    <div className="w-full max-w-xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Select options={POSITIONS} value={position} onValueChange={(value) => setPosition(value as ToastPosition)}>
          <SelectTrigger aria-label="Position" className="w-full cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm" />
          <SelectContent />
        </Select>

        <Select options={LAYOUTS} value={layout} onValueChange={(value) => setLayout(value as typeof layout)}>
          <SelectTrigger aria-label="Layout" className="w-full cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm" />
          <SelectContent />
        </Select>

        <Select options={OVERFLOW} value={overflow} onValueChange={(value) => setOverflow(value as typeof overflow)}>
          <SelectTrigger aria-label="When there are too many" className="w-full cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm" />
          <SelectContent />
        </Select>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Rich colors" checked={rich} onChange={setRich} />
        <Toggle label="Countdown bar" checked={progress} onChange={setProgress} />
        <Toggle label="Close button" checked={close} onChange={setClose} />
      </div>

      <div className="flex gap-2">
        <button type="button" className={BTN} onClick={fire}>
          Show a toast
        </button>
        <button type="button" className={BTN} onClick={() => Array.from({ length: 6 }, fire)}>
          Show six
        </button>
        <button type="button" className={BTN} onClick={() => toast.dismiss()}>
          Clear
        </button>
      </div>

      <Toaster
        store={store}
        position={position}
        layout={layout}
        overflow={overflow}
        data-theme={dark ? "dark" : "light"}
        data-rich={rich || undefined}
        progress={progress}
        closeButton={close}
        visibleToasts={3}
        hotkey={false}
      />
    </div>
  );
}
