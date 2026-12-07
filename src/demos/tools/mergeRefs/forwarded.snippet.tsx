import { useMemo, type ComponentProps } from "react";
import { useElementSize } from "@/hooks/useResizeObserver.hooks";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";

// A component that needs its own ref to the element and still honours the one
// its caller passes (React 19: `ref` is an ordinary prop).
export function Panel({ ref, children, ...props }: ComponentProps<"div">) {
  const { ref: sizeRef, width } = useElementSize({ axis: "width" });
  const setRef = useMemo(() => mergeRefs(sizeRef, ref), [sizeRef, ref]);

  return (
    <div {...props} ref={setRef} data-compact={width < 320}>
      {children}
    </div>
  );
}

// Callback refs may return a cleanup function. The merged ref keeps every one
// of them, so the observer behind useElementSize is released when the element goes.
