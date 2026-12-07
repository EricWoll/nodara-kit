// @docs-page
"use client";

import {
    createContext,
    use,
    useCallback,
    useEffect,
    useId,
    useInsertionEffect,
    useMemo,
    useRef,
    type ComponentProps,
    type KeyboardEvent,
    type Ref,
} from "react";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    useCollapsible,
    type CollapsibleContentProps,
    type CollapsibleProps,
    type CollapsibleTriggerProps,
} from "@/components/ui/collapsible/collapsible.components";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";

const warned = new Set<string>();

function warnOnce(message: string) {
    if (process.env.NODE_ENV === "production" || warned.has(message)) return;

    warned.add(message);
    console.warn(message);
}

/* -------------------------------------------------------------------------- */
/*  Contexts                                                                  */
/* -------------------------------------------------------------------------- */

export interface AccordionContextValue {
    /** Whether one item can be open or several. */
    type: "single" | "multiple";

    /** The `value` of every open item. With `type="single"` it holds at most one. */
    value: string[];

    /** Every item is disabled. (An item can also be disabled on its own.) */
    disabled: boolean;

    /**
     * An open item may be closed. False for the last open one when
     * `collapsible` is off: its trigger is then `aria-disabled`.
     */
    canClose: boolean;

    /**
     * Open or close an item by its `value`. Opening one in a `single`
     * accordion closes the rest. Calls `onValueChange` if that is a change,
     * and does nothing if `canClose` forbids it.
     */
    setItemOpen: (item: string, open: boolean) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

/** Read and control the nearest <Accordion> from anywhere inside it. */
export function useAccordion(): AccordionContextValue {
    const context = use(AccordionContext);

    if (!context) {
        throw new Error("Accordion parts must be rendered inside <Accordion>.");
    }

    return context;
}

export interface AccordionItemContextValue {
    /** The item's `value`. Whether it is open, or disabled, is `useCollapsible()`'s. */
    value: string;

    /** `id` of the item's trigger, which names its content. */
    triggerId: string;
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(
    null,
);

/** Read the nearest <AccordionItem>, from inside it. */
export function useAccordionItem(): AccordionItemContextValue {
    const context = use(AccordionItemContext);

    if (!context) {
        throw new Error("This part must be rendered inside <AccordionItem>.");
    }

    return context;
}

/* -------------------------------------------------------------------------- */
/*  Accordion (root)                                                          */
/* -------------------------------------------------------------------------- */

const NO_VALUE: string[] = [];

const ENABLED_TRIGGER = "[data-accordion-trigger]:not([data-disabled])";

export interface AccordionProps
    extends Omit<ComponentProps<"div">, "defaultValue"> {
    /**
     * `"single"` opens one item and closes the rest, `"multiple"` lets any
     * number stay open.
     *
     * @default "single"
     */
    type?: "single" | "multiple";

    /**
     * Controlled: the `value` of each open item. An array in both modes; with
     * `type="single"` only the first counts. Pair it with `onValueChange`.
     */
    value?: string[];

    /** Initially open items when uncontrolled. @default [] */
    defaultValue?: string[];

    /** Called with the open items whenever they change. Not called on mount. */
    onValueChange?: (value: string[]) => void;

    /**
     * Whether an open item can be closed. Off, a `single` accordion always
     * has one open once it has been opened, and a `multiple` one always keeps
     * its last open item. The trigger that can't close says so with
     * `aria-disabled`.
     *
     * @default true
     */
    collapsible?: boolean;

    /**
     * Disable every item. Items can also be disabled one by one.
     *
     * @default false
     */
    disabled?: boolean;

    /**
     * Render your own element (a `<ul>`) instead of a <div>.
     * @default false
     */
    asChild?: boolean;
}

/**
 * A stack of <AccordionItem>s, each a section that folds. Built on
 * <Collapsible>, so each item slides, renders its content only while open
 * (`keepMounted` and `hiddenUntilFound` work on <AccordionContent>), and
 * follows the same rules for reduced motion and focus.
 *
 * Keyboard, from a trigger: ArrowDown and ArrowUp move to the next and
 * previous trigger (wrapping), Home and End to the first and last. Disabled
 * items are skipped. Enter and Space toggle, as on any button.
 *
 * Put each trigger in an <AccordionHeader>: a screen reader finds sections by
 * their headings.
 *
 * @example
 * <Accordion defaultValue={["shipping"]}>
 *     <AccordionItem value="shipping">
 *         <AccordionHeader>
 *             <AccordionTrigger>Shipping</AccordionTrigger>
 *         </AccordionHeader>
 *         <AccordionContent>Two to four working days.</AccordionContent>
 *     </AccordionItem>
 * </Accordion>
 *
 * @example
 * // Several open at once, and controlled
 * <Accordion type="multiple" value={open} onValueChange={setOpen}>…</Accordion>
 */
function Accordion({
    type = "single",
    value: valueProp,
    defaultValue = NO_VALUE,
    onValueChange,
    collapsible = true,
    disabled = false,
    asChild = false,
    onKeyDown,
    children,
    ref,
    ...props
}: AccordionProps) {
    const [stored, setValue] = useControllableState({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    // One open item at most, whatever was handed in.
    const value = useMemo(
        () =>
            type === "single" && stored.length > 1
                ? stored.slice(0, 1)
                : stored,
        [type, stored],
    );
    const canClose = collapsible || value.length > 1;

    // The setter's own trick: what to build on is the latest value, not this
    // render's, so two calls in one tick ("open a", "open b") both count.
    // Only written for an uncontrolled accordion; a controlled parent may say no.
    const latest = useRef(value);
    const controlled = valueProp !== undefined;

    useInsertionEffect(() => {
        latest.current = value;
    });

    const setItemOpen = useCallback(
        (item: string, open: boolean) => {
            const current = latest.current;

            if (open === current.includes(item)) return;
            if (!open && !collapsible && current.length <= 1) return;

            const next = open
                ? type === "single"
                    ? [item]
                    : [...current, item]
                : current.filter((v) => v !== item);

            if (!controlled) latest.current = next;
            setValue(next);
        },
        [type, collapsible, controlled, setValue],
    );

    const context = useMemo<AccordionContextValue>(
        () => ({ type, value, disabled, canClose, setItemOpen }),
        [type, value, disabled, canClose, setItemOpen],
    );

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);

        if (
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
        ) {
            return;
        }

        const root = event.currentTarget;

        // Only this accordion's own triggers: one nested inside an item has
        // its own list.
        const triggers = Array.from(
            root.querySelectorAll<HTMLElement>(ENABLED_TRIGGER),
        ).filter((trigger) => trigger.closest("[data-accordion]") === root);

        // With one trigger there is nowhere to go, and the key is left to the
        // page (ArrowDown still scrolls).
        const current = triggers.indexOf(event.target as HTMLElement);
        if (current === -1 || triggers.length < 2) return;

        let next: number;

        switch (event.key) {
            case "ArrowDown":
                next = (current + 1) % triggers.length;
                break;
            case "ArrowUp":
                next = (current - 1 + triggers.length) % triggers.length;
                break;
            case "Home":
                next = 0;
                break;
            case "End":
                next = triggers.length - 1;
                break;
            default:
                return;
        }

        event.preventDefault();
        triggers[next]?.focus();
    };

    const rootProps = {
        "data-slot": "accordion",
        ...props,
        "data-accordion": "",
        "data-disabled": disabled ? "" : undefined,
        onKeyDown: handleKeyDown,
    };

    return (
        <AccordionContext value={context}>
            {asChild ? (
                <Slot {...rootProps} ref={ref as Ref<HTMLElement>}>
                    {children}
                </Slot>
            ) : (
                <div {...rootProps} ref={ref}>
                    {children}
                </div>
            )}
        </AccordionContext>
    );
}

Accordion.displayName = "Accordion";

/* -------------------------------------------------------------------------- */
/*  Item                                                                      */
/* -------------------------------------------------------------------------- */

export interface AccordionItemProps
    extends Omit<CollapsibleProps, "open" | "defaultOpen" | "onOpenChange"> {
    /** Names the item in the accordion's `value`. Unique within it. */
    value: string;

    /**
     * This item's trigger can't be used, and arrow-key navigation skips it. An
     * item that is open stays open.
     *
     * @default false
     */
    disabled?: boolean;

    /**
     * Render your own element (an `<li>`) instead of a <div>.
     * @default false
     */
    asChild?: boolean;
}

/**
 * One section: a header with its trigger, and the content. It is a
 * <Collapsible>, with its state kept by the <Accordion>, so `disabled`,
 * `asChild` and the `data-state` and `data-disabled` style hooks work as
 * there. Style the open one with `data-[state=open]:`, or give it `group` and
 * style its parts with `group-data-[state=open]:`.
 *
 * Unstyled. Every part has a `data-slot`: `accordion`, `accordion-item`, `accordion-header`, `accordion-trigger`,
 * `accordion-content`. The item, trigger and content are Collapsibles and also carry `collapsible`,
 * `collapsible-trigger` and `collapsible-content`; a `data-slot` can hold several names, so select with `~=`:
 * `[data-slot~="accordion-trigger"]`.
 */
function AccordionItem({
    value,
    disabled = false,
    ...props
}: AccordionItemProps) {
    const accordion = useAccordion();
    const triggerId = `${useId()}-trigger`;

    const item = useMemo(() => ({ value, triggerId }), [value, triggerId]);

    return (
        <AccordionItemContext value={item}>
            <Collapsible
                data-slot="collapsible accordion-item"
                {...props}
                open={accordion.value.includes(value)}
                onOpenChange={(open) => accordion.setItemOpen(value, open)}
                disabled={accordion.disabled || disabled}
            />
        </AccordionItemContext>
    );
}

AccordionItem.displayName = "Accordion.Item";

/* -------------------------------------------------------------------------- */
/*  Header                                                                    */
/* -------------------------------------------------------------------------- */

export interface AccordionHeaderProps extends ComponentProps<"h3"> {
    /**
     * Which heading, so the accordion fits the page's outline: 3 under an
     * `<h2>` section title.
     *
     * @default 3
     */
    level?: 1 | 2 | 3 | 4 | 5 | 6;

    /**
     * Render your own element instead of a heading. Then give it `role="heading"`
     * and an `aria-level`.
     *
     * @default false
     */
    asChild?: boolean;
}

/**
 * The heading around a trigger. A screen reader lists and jumps between
 * headings, so a trigger outside one is a button nobody finds. Marked with
 * `data-state` and `data-disabled` like the item.
 *
 * @example
 * <AccordionHeader level={2}>
 *     <AccordionTrigger>Shipping</AccordionTrigger>
 * </AccordionHeader>
 */
function AccordionHeader({
    level = 3,
    asChild = false,
    children,
    ref,
    ...props
}: AccordionHeaderProps) {
    const { open, disabled } = useCollapsible();

    const headerProps = {
        "data-slot": "accordion-header",
        ...props,
        "data-state": open ? "open" : "closed",
        "data-disabled": disabled ? "" : undefined,
    };

    if (asChild) {
        return (
            <Slot {...headerProps} ref={ref as Ref<HTMLElement>}>
                {children}
            </Slot>
        );
    }

    const Heading = `h${level}` as "h3";

    return (
        <Heading {...headerProps} ref={ref}>
            {children}
        </Heading>
    );
}

AccordionHeader.displayName = "Accordion.Header";

/* -------------------------------------------------------------------------- */
/*  Trigger                                                                   */
/* -------------------------------------------------------------------------- */

/** Everything a <CollapsibleTrigger> takes, except `id`: the accordion sets that, so the content can be named by it. */
export type AccordionTriggerProps = Omit<CollapsibleTriggerProps, "id">;

const HEADING = "h1, h2, h3, h4, h5, h6, [role='heading']";

/**
 * The button that opens and closes its item. Everything a
 * <CollapsibleTrigger> does, and it is `aria-disabled` while it is the item
 * that `collapsible={false}` won't let close.
 */
function AccordionTrigger({ ref, ...props }: AccordionTriggerProps) {
    const { canClose } = useAccordion();
    const { triggerId } = useAccordionItem();
    const { open } = useCollapsible();

    const elementRef = useRef<HTMLElement | null>(null);
    const setRef = useMemo(
        () => mergeRefs<HTMLElement>(elementRef, ref as Ref<HTMLElement>),
        [ref],
    );

    useEffect(() => {
        if (elementRef.current && !elementRef.current.closest(HEADING)) {
            warnOnce(
                "<AccordionTrigger> is not inside a heading. Wrap it in <AccordionHeader> so screen readers can find the section.",
            );
        }
    }, []);

    return (
        <CollapsibleTrigger
            data-slot="collapsible-trigger accordion-trigger"
            {...props}
            id={triggerId}
            ref={setRef}
            data-accordion-trigger=""
            aria-disabled={open && !canClose ? true : props["aria-disabled"]}
        />
    );
}

AccordionTrigger.displayName = "Accordion.Trigger";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

export interface AccordionContentProps extends CollapsibleContentProps {
    /**
     * Keep it hidden in the way that the browser's find-in-page (and a link to
     * an `#anchor` inside it) can still see: a match opens this item, and in a
     * `single` accordion closes the other. Implies `keepMounted`.
     *
     * @default false
     */
    hiddenUntilFound?: boolean;

    /**
     * What the content is to assistive technology. Left out, it is a `region`
     * named by its trigger with `type="single"`, and has no role with
     * `"multiple"`.
     */
    role?: ComponentProps<"div">["role"];
}

/**
 * What an item shows. A <CollapsibleContent>: it is not rendered while closed,
 * it slides, and `keepMounted`, `hiddenUntilFound` and `duration` are its
 * props.
 *
 * With `type="single"` it is a `region` named by its trigger, which is a
 * landmark people can jump to. With `"multiple"` it has no role, because any
 * number of landmarks can be open at once and a long list of them is noise.
 * Give `role` yourself to choose.
 */
function AccordionContent(props: AccordionContentProps) {
    const { type } = useAccordion();
    const { triggerId } = useAccordionItem();

    const role = props.role ?? (type === "single" ? "region" : undefined);

    return (
        <CollapsibleContent
            data-slot="collapsible-content accordion-content"
            aria-labelledby={
                role === "region" && !props["aria-label"]
                    ? triggerId
                    : undefined
            }
            {...props}
            role={role}
        />
    );
}

AccordionContent.displayName = "Accordion.Content";

/* -------------------------------------------------------------------------- */
/*  Compound export                                                           */
/* -------------------------------------------------------------------------- */

Accordion.Item = AccordionItem;
Accordion.Header = AccordionHeader;
Accordion.Trigger = AccordionTrigger;
Accordion.Content = AccordionContent;

export {
    Accordion,
    AccordionItem,
    AccordionHeader,
    AccordionTrigger,
    AccordionContent,
};
