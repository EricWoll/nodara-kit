"use client";

import { useNavBar } from "@/components/ui/navigationBar/navigationBar.contexts";

const BTN = "cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400";

/** Reads the navigation of this very site: the provider is in its layout. */
export default function Demo() {
  const { isDesktop, isOpen, desktopExpanded, mobileOpen, location, open, close, toggle } = useNavBar();

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded-md border border-rule bg-white p-4 font-mono text-[0.8125rem]">
        <dt className="text-quiet">pathname</dt>
        <dd>{location.pathname}</dd>
        <dt className="text-quiet">isDesktop</dt>
        <dd>{String(isDesktop)}</dd>
        <dt className="text-quiet">isOpen</dt>
        <dd>{String(isOpen)}</dd>
        <dt className="text-quiet">desktopExpanded</dt>
        <dd>{String(desktopExpanded)}</dd>
        <dt className="text-quiet">mobileOpen</dt>
        <dd>{String(mobileOpen)}</dd>
      </dl>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} onClick={open}>
          open()
        </button>
        <button type="button" className={BTN} onClick={close}>
          close()
        </button>
        <button type="button" className={BTN} onClick={toggle}>
          toggle()
        </button>
      </div>
      <p className="text-sm text-quiet">On a wide screen these expand and collapse the sidebar. On a phone they open and close the drawer.</p>
    </div>
  );
}
