// @docs-page
"use client";

import { useCallback, useInsertionEffect, useLayoutEffect, useMemo, useRef, type PointerEvent } from "react";

import {
    startDrag,
    type DragEnd,
    type DragOptions,
    type DragPoint,
    type DragSession,
} from "@/lib/tools/drag.tools";

export type { DragAxis, DragBounds, DragEnd, DragEndReason, DragPoint, DragRect, DragSnap, DragSource } from "@/lib/tools/drag.tools";

export interface UseDragOptions extends Omit<DragOptions, "element"> {
    /** Ignore presses. @default false */
    disabled?: boolean;
}

export interface UseDragResult {
    /** Spread onto the element you want to be draggable. */
    props: { onPointerDown: (event: PointerEvent<HTMLElement>) => void };

    /** Whether a drag is under way. Read it from a handler or an effect: it doesn't re-render. */
    isDragging: () => boolean;

    /** End the drag now, as cancelled (`reason: "stopped"`). */
    cancel: () => void;
}

/**
 * Makes any element draggable with a pointer: a mouse, a finger or a pen.
 *
 * The hook is the React side of `startDrag` (`@/lib/tools/drag.tools`), which
 * does the hard part: pointer capture, a guaranteed single `onEnd`, the page
 * lock, Escape to cancel, and callbacks that can throw without breaking
 * anything. The hook never re-renders (nothing is state: `onMove` is yours to
 * apply, to the DOM or to a store, as often as you like), always calls your
 * latest callbacks so closures are never stale, and ends the drag as
 * cancelled if the element unmounts, while your refs are still attached. It
 * does nothing for a press that a handler before it already cancelled
 * (`event.defaultPrevented`).
 *
 * `onStart` can refuse a press by returning `false`. `onEnd` always follows an
 * accepted start, with `cancelled` telling you whether to keep or undo the
 * result.
 *
 * Give the element `touch-action: none` (`touch-none` in Tailwind), or a
 * touch drag will scroll the page instead.
 *
 * @example
 * function Draggable() {
 *     const [offset, setOffset] = useState({ x: 0, y: 0 });
 *     const origin = useRef(offset);
 *
 *     const drag = useDrag({
 *         cursor: "grabbing",
 *         onStart: () => void (origin.current = offset),
 *         onMove: ({ dx, dy }) => setOffset({ x: origin.current.x + dx, y: origin.current.y + dy }),
 *         onEnd: ({ cancelled }) => cancelled && setOffset(origin.current),
 *     });
 *
 *     return (
 *         <div {...drag.props} className="touch-none" style={{ translate: `${offset.x}px ${offset.y}px` }}>
 *             Drag me. Escape puts me back.
 *         </div>
 *     );
 * }
 *
 * @example
 * // Next to your own pointer handler: call both.
 * <div onPointerDown={(event) => { track(event); drag.props.onPointerDown(event); }} />
 */
export function useDrag(options: UseDragOptions = {}): UseDragResult {
    const latest = useRef(options);

    useInsertionEffect(() => {
        latest.current = options;
    });

    const session = useRef<DragSession | null>(null);

    const onPointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
        const { disabled, cursor, lockPage, primaryOnly, cancelOnEscape, preventDefault, focus, bounds, target, axis, snap, threshold, capture } = latest.current;

        // A session that has ended without a word (a press that never passed its threshold) is just stale.
        if (disabled || event.defaultPrevented || session.current?.active) return;

        // `onEnd` can run before `startDrag` returns (a pointer that can't be captured), so it clears
        // the session itself and the return value is only kept if the drag is still going.
        const started = startDrag(event, {
            cursor,
            lockPage,
            primaryOnly,
            cancelOnEscape,
            preventDefault,
            focus,
            bounds,
            target,
            axis,
            snap,
            threshold,
            capture,
            onStart: (point: DragPoint) => latest.current.onStart?.(point),
            onMove: (point: DragPoint) => latest.current.onMove?.(point),
            onEnd: (end: DragEnd) => {
                session.current = null;
                latest.current.onEnd?.(end);
            },
        });

        session.current = started?.active ? started : null;
    }, []);

    // A drag must not outlive its element. A layout effect, so `onEnd` runs while the element and
    // your refs are still there (a passive cleanup runs after React has detached them).
    useLayoutEffect(() => () => session.current?.cancel(), []);

    return useMemo(
        () => ({
            props: { onPointerDown },
            isDragging: () => session.current?.active === true && session.current.started,
            cancel: () => session.current?.cancel(),
        }),
        [onPointerDown],
    );
}

export default useDrag;
