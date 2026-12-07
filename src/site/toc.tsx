"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import { Drawer } from "@/components/ui/drawer/drawer.components";
import { cn } from "@/lib/tools/cn.tools";

export interface TocItem {
  id: string;
  title: string;
  /** A label that the items after it are under, not a link. */
  heading?: boolean;
}

/**
 * The section being read: the last heading that has reached a line a third of the way down the window, or the first
 * one while none has. It is worked out from where the headings are now, so it is right on arrival (at the top it is the
 * first section, and on a page you come back to it is not what the last page left behind) and after any jump.
 */
function useActiveId(items: TocItem[]) {
  const ids = items.filter((item) => !item.heading).map((item) => item.id);

  // A new page has new sections: the key is what they are, since `items` itself is a new array on every render.
  const key = ids.join("\n");
  const [state, setState] = useState({ key, id: ids[0] ?? "" });
  const active = state.key === key ? state.id : (ids[0] ?? "");

  useEffect(() => {
    const targets = key
      ? key
          .split("\n")
          .map((id) => document.getElementById(id))
          .filter((el): el is HTMLElement => Boolean(el))
      : [];
    if (targets.length === 0) return;

    const update = () => {
      const line = window.innerHeight * 0.35;
      // At the very bottom the last sections can't reach the line, so the last one is the one being read.
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      let current = targets[0]!;
      for (const target of targets) {
        if (target.getBoundingClientRect().top > line) break;
        current = target;
      }
      if (atEnd) current = targets[targets.length - 1]!;

      setState((was) => (was.key === key && was.id === current.id ? was : { key, id: current.id }));
    };

    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), update()));
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Demos and images settle after the page is shown and move the headings without a scroll.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [key]);

  return active;
}

function Links({ items, active, onNavigate }: { items: TocItem[]; active: string; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col border-s border-rule">
      {items.map((item) =>
        item.heading ? (
          <li key={item.title} className="-ms-px mt-3 border-s border-transparent py-1 ps-3 text-xs font-medium tracking-wide text-quiet uppercase">
            {item.title}
          </li>
        ) : (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={onNavigate}
            aria-current={active === item.id ? "location" : undefined}
            className={cn(
              "-ms-px block border-s py-1 ps-3 text-sm leading-snug text-quiet transition-colors hover:text-ink",
              active === item.id ? "border-signal font-medium text-ink" : "border-transparent",
            )}
          >
            {item.title}
          </a>
        </li>
        ),
      )}
    </ul>
  );
}

/** Sticky list of sections on wide screens. */
export function TocRail({ items }: { items: TocItem[] }) {
  const active = useActiveId(items);

  return (
    <nav aria-label="On this page" className="sticky top-24 hidden max-h-[calc(100dvh-8rem)] w-52 shrink-0 self-start overflow-y-auto xl:block">
      <p className="mb-2 text-sm font-medium">On this page</p>
      <Links items={items} active={active} />
    </nav>
  );
}

/** The same list in a Drawer, below `xl`. */
export function TocDrawer({ items }: { items: TocItem[] }) {
  const [open, setOpen] = useState(false);
  const active = useActiveId(items);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
      >
        <ListTree className="size-4" aria-hidden />
        On this page
      </button>
      <Drawer open={open} onOpenChange={setOpen} label="On this page" side="right" className="w-[16rem] p-5">
        <p className="mb-3 text-sm font-medium">On this page</p>
        <Links items={items} active={active} onNavigate={() => setOpen(false)} />
      </Drawer>
    </div>
  );
}
