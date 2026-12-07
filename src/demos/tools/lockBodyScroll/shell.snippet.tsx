import { useEffect, type ReactNode } from "react";
import { lockBodyScroll } from "@/lib/tools/scrollLock.tools";

/*
 * The document never scrolls; one wrapper does:
 *
 *   html, body { height: 100%; }
 *   body { margin: 0; overflow: hidden; }
 *   #root { height: 100%; overflow-y: auto; overflow-x: hidden; overscroll-behavior: none; scrollbar-gutter: stable; }
 *
 * lockBodyScroll finds #root by itself: it is the first element that fills the
 * window and scrolls. It locks #root, keeps its scrollbar's space, and leaves
 * the window alone.
 */
export function Overlay({ open, children }: { open: boolean; children: ReactNode }) {
  useEffect(() => (open ? lockBodyScroll() : undefined), [open]);

  return open ? <div className="fixed inset-0 overscroll-contain overflow-y-auto">{children}</div> : null;
}

// A layout with several scrollers, or one the search can't tell, is named instead.
// Every element that carries the attribute is locked, and nothing else is.
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div data-scroll-root className="h-dvh overflow-y-auto overscroll-none [scrollbar-gutter:stable]">
      {children}
    </div>
  );
}

// Or say so where you lock: an element, or a selector for one.
export function lockMain() {
  return lockBodyScroll("#main");
}
