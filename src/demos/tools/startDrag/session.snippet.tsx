import { startDrag, type DragSession } from "@/lib/tools/drag.tools";

let current: DragSession | null = null;

export function onPointerDown(event: PointerEvent, element: HTMLElement) {
  // The pointer is captured, the page's cursor and text selection are locked,
  // and onEnd runs exactly once, however the drag finishes.
  current = startDrag(event, {
    element,
    bounds: "parent", // or an element, a ref, a function, a rectangle, "viewport", "scroll" (the default) or false
    axis: "x",
    snap: 16,
    onStart: () => element.setAttribute("data-dragging", ""),
    onMove: ({ dx }) => (element.style.translate = `${dx}px 0`),
    onEnd: ({ reason }) => {
      // "release" | "cancel" | "escape" | "lost" | "stopped"
      element.removeAttribute("data-dragging");
      current = null;
      console.log("ended by", reason);
    },
  });
}

// From anywhere else: end it as if Escape had been pressed.
export const cancelDrag = () => current?.cancel();
