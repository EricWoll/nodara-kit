// @docs-page
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

/** One open popup, as the provider keeps it in its stack. */
interface Layer {
  /** What tells this layer from the others. */
  id: string;
  /** The elements that count as "inside": a press on one of them, or anything in one, is not outside. */
  getRoots: () => readonly (Element | null | undefined)[];
  /** Called when a press lands outside this layer and it is the one to go. */
  onDismiss: () => void;
}

/** What `DismissalProvider` puts in the context. */
interface DismissalContextValue {
  /** Adds a layer on top of the stack. Returns what takes it out again. */
  registerLayer(layer: Layer): () => void;
}

export const DismissalContext = createContext<DismissalContextValue | null>(
  null,
);

export interface DismissalProviderProps {
  children: ReactNode;
}

/**
 * Keeps the stack of open layers (popups, menus, drawers) for everything beneath it and listens for presses once, on
 * the document, for all of them. A press inside a layer leaves it and the layers beneath it open and dismisses
 * every layer opened above it; a press outside all of them dismisses all of them, the newest first.
 */
export function DismissalProvider({ children }: DismissalProviderProps) {
  const stackRef = useRef<Layer[]>([]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;

      const path = event.composedPath();
      const stack = stackRef.current;
      let hitIndex = -1;

      for (let index = stack.length - 1; index >= 0; index -= 1) {
        const hit = stack[index]
          .getRoots()
          .some((root) => root != null && path.includes(root));
        if (hit) {
          hitIndex = index;
          break;
        }
      }

      // Snapshot callbacks first. A dismissal can synchronously unmount a layer
      // and mutate the live stack while this loop is running.
      const dismiss = stack
        .slice(hitIndex + 1)
        .reverse()
        .map((layer) => layer.onDismiss);

      for (const callback of dismiss) callback();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", handlePointerDown, true);
  }, []);

  const registerLayer = useCallback((layer: Layer) => {
    stackRef.current = [...stackRef.current, layer];
    return () => {
      stackRef.current = stackRef.current.filter(
        (candidate) => candidate.id !== layer.id,
      );
    };
  }, []);

  const value = useMemo(() => ({ registerLayer }), [registerLayer]);
  return (
    <DismissalContext.Provider value={value}>
      {children}
    </DismissalContext.Provider>
  );
}

export interface DismissableLayerOptions {
  /** Whether the layer is open. It is on the stack only while this is true. */
  enabled: boolean;
  /** The elements that are inside the layer: its panel and what opened it. Read on every press, so refs are fine. */
  getRoots: () => readonly (Element | null | undefined)[];
  /** What to do when a press lands outside. Close the layer here. The latest function is always the one called. */
  onDismiss: () => void;
}

/**
 * Puts a layer on the nearest `DismissalProvider`'s stack while `enabled`, so a press outside it calls `onDismiss`.
 * Without a provider it does nothing: the layer then has to listen for itself, with `useOutsidePress`.
 */
export function useDismissableLayer({ enabled, getRoots, onDismiss }: DismissableLayerOptions) {
  const context = useContext(DismissalContext);
  const id = useId();
  const getRootsRef = useRef(getRoots);
  const onDismissRef = useRef(onDismiss);
  getRootsRef.current = getRoots;
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!enabled || !context) return;
    return context.registerLayer({
      id,
      getRoots: () => getRootsRef.current(),
      onDismiss: () => onDismissRef.current(),
    });
  }, [context, enabled, id]);
}
