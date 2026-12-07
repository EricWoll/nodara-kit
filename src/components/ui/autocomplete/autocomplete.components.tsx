// @docs-page
"use client";

import {
    createContext,
    use,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type ComponentProps,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    type Ref,
    type RefObject,
} from "react";

import { cn } from "@/lib/tools/cn.tools";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { Slot } from "@/components/ui/slot/slot.components";
import {
    DropdownGroup,
    DropdownLabel,
    DropdownSeparator,
} from "@/components/ui/dropdown/dropdown.components";
import { useControllableState } from "@/hooks/useControllableState.hooks";
import {
    useAnchoredPosition,
    type Align,
    type Side,
} from "@/hooks/useAnchoredPosition.hooks";
import { useOutsidePress } from "@/hooks/useOutsidePress.hooks";
import { usePopoverVisibility } from "@/hooks/usePopoverVisibility.hooks";

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

interface AutocompleteContextValue {
    /** The chosen option's value, or `""`. */
    value: string;

    /** The chosen option's label, or `""`. */
    label: string;

    /** What the input shows: what you're typing, else the chosen option's label. */
    display: string;

    isEmpty: boolean;

    /** There is nothing to show: no results and nothing typed. */
    hidden: boolean;

    /** The suggestion list is on screen. */
    isOpen: boolean;

    disabled: boolean;
    openOnFocus: boolean;
    contentId: string;
    rootRef: RefObject<HTMLDivElement | null>;
    inputRef: RefObject<HTMLInputElement | null>;
    contentRef: RefObject<HTMLDivElement | null>;

    setOpen: (open: boolean) => void;

    /**
     * Highlight an option. Focus never leaves the input; this is
     * `aria-activedescendant`. The option is scrolled into view unless
     * `scroll` is `false` (what a pointer hover uses: hovering a half-visible
     * option must not make the list jump under the pointer).
     */
    setActive: (option: HTMLElement | null, scroll?: boolean) => void;
    moveActive: (direction: 1 | -1) => void;

    /** Choose the highlighted option. Returns false if none is highlighted. */
    selectActive: () => boolean;

    /** The user typed. Clears the current selection. */
    change: (text: string) => void;
    select: (value: string, label: string) => void;
    clear: () => void;
}

const AutocompleteContext = createContext<AutocompleteContextValue | null>(
    null,
);

/** Read and control the nearest <Autocomplete> from anywhere inside it. */
export function useAutocomplete(): AutocompleteContextValue {
    const context = use(AutocompleteContext);

    if (!context) {
        throw new Error(
            "Autocomplete parts must be rendered inside <Autocomplete>.",
        );
    }

    return context;
}

/* -------------------------------------------------------------------------- */
/*  Selection: what is chosen. Shared by <Autocomplete> and <AutocompleteSync> */
/* -------------------------------------------------------------------------- */

interface SelectionOptions {
    value?: string;
    defaultValue?: string;
    valueLabel?: string;
    onValueChange?: (value: string, label: string) => void;
}

interface Selection {
    value: string;

    /** Label of `value`; `""` when nothing is chosen. */
    label: string;

    /**
     * Bumps on every pick and clear. An input's half-typed text belongs to one
     * version, so a pick made in another input discards it.
     */
    version: number;

    /** Returns the new version. */
    choose: (value: string, label: string) => number;

    /** Returns the new version. */
    clear: () => number;

    /** The user started editing: forget the choice, keep the version. */
    unselect: () => void;
}

function useSelection({
    value: valueProp,
    defaultValue = "",
    valueLabel,
    onValueChange,
}: SelectionOptions): Selection {
    // The label the *next* onValueChange call should carry.
    const pendingLabel = useRef(valueLabel ?? "");

    const [value, setValue] = useControllableState({
        value: valueProp,
        defaultValue,
        onChange: (next) => onValueChange?.(next, pendingLabel.current),
    });

    const [pickedLabel, setPickedLabel] = useState("");
    const [version, setVersion] = useState(0);

    // The counter lives in a ref too, so `choose` and `clear` never change
    // identity (and two calls in one tick still get two different versions).
    const versionRef = useRef(0);

    // Controlled: the parent owns the label too. Uncontrolled: `valueLabel`
    // only describes the starting value; once something is picked, that wins.
    const label = !value
        ? ""
        : valueProp !== undefined
          ? (valueLabel ?? pickedLabel)
          : pickedLabel || (valueLabel ?? "");

    const choose = useCallback(
        (next: string, nextLabel: string) => {
            pendingLabel.current = nextLabel;
            setValue(next);
            setPickedLabel(nextLabel);
            setVersion((versionRef.current += 1));
            return versionRef.current;
        },
        [setValue],
    );

    const clear = useCallback(() => {
        pendingLabel.current = "";
        setValue("");
        setPickedLabel("");
        setVersion((versionRef.current += 1));
        return versionRef.current;
    }, [setValue]);

    const unselect = useCallback(() => {
        pendingLabel.current = "";
        setValue("");
    }, [setValue]);

    return useMemo(
        () => ({ value, label, version, choose, clear, unselect }),
        [value, label, version, choose, clear, unselect],
    );
}

/** The selection of the nearest <AutocompleteSync>, if there is one. */
const SyncContext = createContext<Selection | null>(null);

const warned = new Set<string>();

function warnOnce(message: string) {
    if (process.env.NODE_ENV === "production" || warned.has(message)) return;

    warned.add(message);
    console.warn(message);
}

export interface AutocompleteSyncProps {
    children?: ReactNode;

    /** Controlled chosen value for the whole group. `""` for none. */
    value?: string;

    /** Initial value when uncontrolled. @default "" */
    defaultValue?: string;

    /** Label of `value`. Needed when `value` is set before anything is picked. */
    valueLabel?: string;

    /** Called with the chosen value and its label, or `""` and `""` when it is cleared or edited. */
    onValueChange?: (value: string, label: string) => void;
}

/**
 * Makes every <Autocomplete> inside it share one chosen value. Pick an option
 * in one and all of them show it; clear or edit one and all of them empty.
 *
 * It renders no element, so put it anywhere. Each group is independent: any
 * number of <AutocompleteSync>s on a page never see each other, and an
 * <Autocomplete> outside of every one stays on its own.
 *
 * Inside a group, set `value`, `defaultValue`, `valueLabel` and `onValueChange`
 * here, not on the <Autocomplete>s (they are ignored there). The text typed
 * into an input, `isEmpty`, `onQueryChange`, `disabled` and the open list stay
 * per input, so each one can filter its own results.
 *
 * @example
 * <AutocompleteSync onValueChange={(city) => save(city)}>
 *     <CityPicker />   // each renders an <Autocomplete> with its own list
 *     <CityPicker />
 *     <CityPicker />
 * </AutocompleteSync>
 */
function AutocompleteSync({ children, ...options }: AutocompleteSyncProps) {
    const selection = useSelection(options);

    return <SyncContext value={selection}>{children}</SyncContext>;
}

AutocompleteSync.displayName = "AutocompleteSync";

/* -------------------------------------------------------------------------- */
/*  Autocomplete (root)                                                       */
/* -------------------------------------------------------------------------- */

export interface AutocompleteProps
    extends Omit<ComponentProps<"div">, "defaultValue"> {
    /**
     * Controlled value of the chosen option. `""` for none. (Inside an
     * <AutocompleteSync>, `value`, `defaultValue`, `valueLabel` and
     * `onValueChange` belong on the sync instead.)
     */
    value?: string;

    /** Initial value when uncontrolled. @default "" */
    defaultValue?: string;

    /**
     * The label of `value`, shown in the input. Needed whenever `value` is set
     * before the user picks anything (`defaultValue`, or a controlled `value`
     * you load from elsewhere). After a pick, the picked label is used.
     *
     * Ignored inside an <AutocompleteSync>: set it there.
     */
    valueLabel?: string;

    /**
     * Your search found nothing. The list then shows `emptyState`, and is
     * hidden entirely until the user has typed something.
     *
     * You do the filtering (client-side or a request); this only reports it.
     *
     * @default false
     */
    isEmpty?: boolean;

    /**
     * Called with the chosen value and its label, or `""` and `""` when the
     * user edits or clears the selection. Keep the pair in state and pass them
     * back as `value` and `valueLabel` to control the component.
     */
    onValueChange?: (value: string, label: string) => void;

    /** Called with the text in the input as the user types, and with `""` after a pick or clear. Filter here. */
    onQueryChange?: (query: string) => void;

    /**
     * After a pick, keep the chosen label in the input (a field).
     * Off, the input empties (a search box that adds things).
     *
     * @default false
     */
    keepInputOnSelect?: boolean;

    /** @default false */
    disabled?: boolean;

    /** Controlled open state of the suggestion list. */
    open?: boolean;

    /** Initial open state when uncontrolled. @default false */
    defaultOpen?: boolean;

    onOpenChange?: (open: boolean) => void;

    /** Open the list when the input receives focus. @default true */
    openOnFocus?: boolean;
}

/**
 * A text input with a list of suggestions. Focus stays in the input while you
 * arrow through the options (`aria-activedescendant`), so typing never stops.
 *
 * The list renders in the browser's top layer via the Popover API: no portal
 * and no z-index, and it works inside a <Dialog>. It is as wide as the root
 * element, which is also what it is positioned against, so wrap the input and
 * its clear button in this component.
 *
 * Keys: ArrowDown/ArrowUp move (wrapping) and open the list, Enter chooses the
 * highlighted option, Escape closes it, Tab closes it and moves on.
 *
 * Unstyled, apart from what placing the list needs. Style hooks: `data-slot` (`autocomplete` on this element,
 * `autocomplete-input`, `autocomplete-clear`, `autocomplete-content`, `autocomplete-empty`, `autocomplete-item`),
 * `data-state="open|closed"` and `data-disabled` here.
 *
 * @example
 * <Autocomplete
 *     onQueryChange={setQuery}
 *     onValueChange={setCity}
 *     isEmpty={results.length === 0}
 * >
 *     <AutocompleteInput placeholder="Search cities" />
 *     <AutocompleteClear />
 *     <AutocompleteContent aria-label="Cities">
 *         {results.map((city) => (
 *             <AutocompleteItem key={city.id} value={city.id}>
 *                 {city.name}
 *             </AutocompleteItem>
 *         ))}
 *     </AutocompleteContent>
 * </Autocomplete>
 *
 * To keep several of these showing the same choice, wrap them in an
 * <AutocompleteSync>.
 */
function Autocomplete({
    value: valueProp,
    defaultValue,
    valueLabel,
    isEmpty = false,
    onValueChange,
    onQueryChange,
    keepInputOnSelect = false,
    disabled = false,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    openOnFocus = true,
    ref,
    ...props
}: AutocompleteProps) {
    const contentId = useId();

    const rootRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const activeRef = useRef<HTMLElement | null>(null);

    const own = useSelection({
        value: valueProp,
        defaultValue,
        valueLabel,
        onValueChange,
    });

    const sync = use(SyncContext);
    const selection = sync ?? own;
    const { value, label, version } = selection;

    useEffect(() => {
        if (
            sync &&
            (valueProp !== undefined ||
                defaultValue !== undefined ||
                valueLabel !== undefined ||
                onValueChange !== undefined)
        ) {
            warnOnce(
                "<Autocomplete> inside <AutocompleteSync> ignores value, defaultValue, valueLabel and onValueChange. Set them on <AutocompleteSync>.",
            );
        }
    }, [sync, valueProp, defaultValue, valueLabel, onValueChange]);

    const [open, setOpen] = useControllableState({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });

    // What the user typed into THIS input, tagged with the selection version it
    // belongs to. A pick or clear anywhere in the group makes it stale.
    const [query, setQuery] = useState<{ text: string; version: number } | null>(
        null,
    );

    const typed = query && query.version === version ? query.text : null;

    // `typed` null means "not typing": show the chosen label instead.
    const display = typed ?? label;
    const hidden = isEmpty && !display.trim();
    const isOpen = open && !hidden && !disabled;

    /*
     * The highlighted option is driven through the DOM, not React state: an
     * arrow key then touches two elements instead of re-rendering every item
     * in a long list. `aria-activedescendant` is never a React prop, so React
     * never overwrites it.
     */
    const setActive = useCallback((option: HTMLElement | null, scroll = true) => {
        const previous = activeRef.current;
        if (previous === option) return;

        previous?.removeAttribute("data-active");
        activeRef.current = option;

        const input = inputRef.current;

        if (option) {
            option.setAttribute("data-active", "");
            input?.setAttribute("aria-activedescendant", option.id);
            if (scroll) option.scrollIntoView({ block: "nearest" });
        } else {
            input?.removeAttribute("aria-activedescendant");
        }
    }, []);

    useEffect(() => {
        if (!isOpen) setActive(null);
    }, [isOpen, setActive]);

    const getOptions = useCallback(
        () =>
            Array.from(
                contentRef.current?.querySelectorAll<HTMLElement>(
                    '[role="option"]:not([aria-disabled="true"])',
                ) ?? [],
            ),
        [],
    );

    const moveActive = useCallback(
        (direction: 1 | -1) => {
            const options = getOptions();
            if (options.length === 0) return;

            const current = activeRef.current
                ? options.indexOf(activeRef.current)
                : -1;

            const next =
                direction === 1
                    ? (current + 1) % options.length
                    : current <= 0
                      ? options.length - 1
                      : current - 1;

            setActive(options[next]);
        },
        [getOptions, setActive],
    );

    const selectActive = useCallback(() => {
        const option = activeRef.current;
        if (!option?.isConnected) return false;

        option.click();
        return true;
    }, []);

    const change = useCallback(
        (text: string) => {
            // The text no longer matches the selection.
            if (value) selection.unselect();
            setActive(null);
            setQuery({ text, version });
            onQueryChange?.(text);
        },
        [value, selection, version, setActive, onQueryChange],
    );

    const select = useCallback(
        (next: string, nextLabel: string) => {
            const nextVersion = selection.choose(next, nextLabel);
            setQuery(keepInputOnSelect ? null : { text: "", version: nextVersion });
            onQueryChange?.(keepInputOnSelect ? nextLabel : "");
            setActive(null);
            setOpen(false);
        },
        [selection, keepInputOnSelect, onQueryChange, setActive, setOpen],
    );

    const clear = useCallback(() => {
        const nextVersion = selection.clear();
        setQuery({ text: "", version: nextVersion });
        onQueryChange?.("");
        setActive(null);
    }, [selection, onQueryChange, setActive]);

    // Light dismiss. The list is inside the root's DOM subtree, so a press on
    // an option, the input or the clear button all count as inside.
    useOutsidePress(isOpen, () => [rootRef.current], () => setOpen(false));

    const setRef = useMemo(
        () => mergeRefs<HTMLDivElement>(rootRef, ref),
        [ref],
    );

    const context = useMemo<AutocompleteContextValue>(
        () => ({
            value,
            label,
            display,
            isEmpty,
            hidden,
            isOpen,
            disabled,
            openOnFocus,
            contentId,
            rootRef,
            inputRef,
            contentRef,
            setOpen,
            setActive,
            moveActive,
            selectActive,
            change,
            select,
            clear,
        }),
        [
            value,
            label,
            display,
            isEmpty,
            hidden,
            isOpen,
            disabled,
            openOnFocus,
            contentId,
            setOpen,
            setActive,
            moveActive,
            selectActive,
            change,
            select,
            clear,
        ],
    );

    return (
        <AutocompleteContext value={context}>
            <div
                data-slot="autocomplete"
                {...props}
                ref={setRef}
                data-state={isOpen ? "open" : "closed"}
                data-disabled={disabled || undefined}
            />
        </AutocompleteContext>
    );
}

Autocomplete.displayName = "Autocomplete";

/* -------------------------------------------------------------------------- */
/*  Input                                                                     */
/* -------------------------------------------------------------------------- */

export type AutocompleteInputProps = Omit<
    ComponentProps<"input">,
    "value" | "defaultValue" | "onChange" | "disabled"
>;

/**
 * The text field. It is the combobox: it keeps focus the whole time and points
 * at the highlighted option with `aria-activedescendant`.
 */
function AutocompleteInput({
    ref,
    onFocus,
    onClick,
    onKeyDown,
    ...props
}: AutocompleteInputProps) {
    const ac = useAutocomplete();

    const setRef = useMemo(
        () => mergeRefs<HTMLInputElement>(ac.inputRef, ref),
        [ac.inputRef, ref],
    );

    return (
        <input
            data-slot="autocomplete-input"
            autoComplete="off"
            {...props}
            ref={setRef}
            role="combobox"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={ac.isOpen}
            aria-controls={ac.isOpen ? ac.contentId : undefined}
            disabled={ac.disabled}
            value={ac.display}
            onChange={(event) => {
                ac.change(event.target.value);
                ac.setOpen(true);
            }}
            onFocus={(event) => {
                onFocus?.(event);
                if (!event.defaultPrevented && ac.openOnFocus) ac.setOpen(true);
            }}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) ac.setOpen(true);
            }}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;

                switch (event.key) {
                    case "ArrowDown":
                    case "ArrowUp":
                        event.preventDefault();
                        if (ac.isOpen) {
                            ac.moveActive(event.key === "ArrowDown" ? 1 : -1);
                        } else {
                            ac.setOpen(true);
                        }
                        return;

                    case "Enter":
                        // Only swallow Enter when it actually chose something,
                        // so it still submits a form otherwise.
                        if (ac.isOpen && ac.selectActive()) event.preventDefault();
                        return;

                    case "Escape":
                        if (ac.isOpen) {
                            event.preventDefault();
                            event.stopPropagation();
                            ac.setOpen(false);
                        }
                        return;

                    case "Tab":
                        ac.setOpen(false);
                        return;
                }
            }}
        />
    );
}

AutocompleteInput.displayName = "AutocompleteInput";

/* -------------------------------------------------------------------------- */
/*  Clear                                                                     */
/* -------------------------------------------------------------------------- */

export type AutocompleteClearProps = ComponentProps<"button">;

/**
 * Empties the input and the selection, and returns focus to the input.
 * Renders nothing while the input is empty. Give it an `aria-label` if you
 * replace the default "×" with an icon (default: "Clear").
 */
function AutocompleteClear({
    children = "×",
    onMouseDown,
    onClick,
    ...props
}: AutocompleteClearProps) {
    const { display, disabled, clear, inputRef } = useAutocomplete();
    if (!display || disabled) return null;

    return (
        <button
            data-slot="autocomplete-clear"
            type="button"
            tabIndex={-1}
            aria-label="Clear"
            {...props}
            onMouseDown={(event) => {
                onMouseDown?.(event);
                // Keep focus in the input.
                event.preventDefault();
            }}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;

                clear();
                inputRef.current?.focus();
            }}
        >
            {children}
        </button>
    );
}

AutocompleteClear.displayName = "AutocompleteClear";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

export interface AutocompleteContentProps
    extends Omit<ComponentProps<"div">, "popover" | "id" | "role"> {
    /** Shown while `isEmpty` is true and the user has typed something. @default "No results found" */
    emptyState?: ReactNode;

    /** Side of the root to open on. Flips if it doesn't fit. @default "bottom" */
    side?: Side;

    /** @default "start" */
    align?: Align;

    /** Gap between the root and the list, in px. @default 4 */
    sideOffset?: number;

    /** Minimum distance kept from the viewport edges, in px. @default 8 */
    collisionPadding?: number;
}

/**
 * The suggestion list. It is exactly as wide as the root (override with a
 * width class), and only mounts its children while it is showing.
 *
 * Give it an accessible name with `aria-label`.
 *
 * Unstyled. Style hooks: `data-slot="autocomplete-content"` (and `autocomplete-empty` for the empty state),
 * `data-state="open|closed"` and `data-side`, plus the CSS variables `--anchor-width`, `--available-height` and
 * `--available-width`. It never grows past the space available; set `--content-max-height` to cap it lower.
 */
function AutocompleteContent({
    emptyState = "No results found",
    side = "bottom",
    align = "start",
    sideOffset = 4,
    collisionPadding = 8,
    className,
    children,
    onMouseDown,
    ref,
    ...props
}: AutocompleteContentProps) {
    const { isOpen, isEmpty, contentId, rootRef, contentRef, setOpen } =
        useAutocomplete();

    const setRef = useMemo(
        () => mergeRefs<HTMLDivElement>(contentRef, ref),
        [contentRef, ref],
    );

    usePopoverVisibility(contentRef, isOpen);

    useAnchoredPosition(rootRef, contentRef, {
        enabled: isOpen,
        side,
        align,
        sideOffset,
        collisionPadding,
        onAnchorHidden: () => setOpen(false),
    });

    return (
        <div
            data-slot="autocomplete-content"
            {...props}
            ref={setRef}
            id={contentId}
            role="listbox"
            popover="manual"
            data-state={isOpen ? "open" : "closed"}
            onMouseDown={(event: MouseEvent<HTMLDivElement>) => {
                onMouseDown?.(event);
                // Clicking an option must not move focus out of the input.
                event.preventDefault();
            }}
            className={cn(
                // Reset the UA popover box. Position is set by useAnchoredPosition.
                "m-0 inset-auto",
                "w-(--anchor-width)",
                "max-h-[min(var(--content-max-height,100dvh),var(--available-height,100dvh))] max-w-[var(--available-width,100vw)]",
                "overflow-x-hidden overflow-y-auto overscroll-contain",
                className,
            )}
        >
            {isOpen &&
                (isEmpty ? (
                    <div data-slot="autocomplete-empty">{emptyState}</div>
                ) : (
                    children
                ))}
        </div>
    );
}

AutocompleteContent.displayName = "AutocompleteContent";

/* -------------------------------------------------------------------------- */
/*  Item                                                                      */
/* -------------------------------------------------------------------------- */

export interface AutocompleteItemProps
    extends Omit<ComponentProps<"div">, "onSelect" | "role"> {
    /** What `onValueChange` receives. */
    value: string;

    /**
     * What the input shows after this option is chosen. Defaults to the
     * option's text content.
     */
    label?: string;

    /** Can't be chosen or highlighted. @default false */
    disabled?: boolean;

    /** Runs after the option is chosen. */
    onSelect?: (value: string) => void;

    /** Render your own element (e.g. a <Link>) instead of a <div>. */
    asChild?: boolean;
}

/**
 * One suggestion. Style the highlighted one with `data-active:` and the chosen
 * one with `data-[selected=true]:`. Style hook: `data-slot="autocomplete-item"`.
 *
 * @example
 * <AutocompleteItem value="lon">London</AutocompleteItem>
 * <AutocompleteItem value="par" label="Paris, FR">
 *     Paris <span className="text-zinc-500">France</span>
 * </AutocompleteItem>
 */
function AutocompleteItem({
    value,
    label,
    disabled = false,
    onSelect,
    asChild = false,
    id: idProp,
    className,
    onClick,
    onPointerMove,
    ref,
    children,
    ...props
}: AutocompleteItemProps) {
    const ac = useAutocomplete();
    const generatedId = useId();
    const selected = ac.value === value;

    const itemProps = {
        "data-slot": "autocomplete-item",
        ...props,
        id: idProp ?? generatedId,
        role: "option",
        "aria-selected": selected,
        "aria-disabled": disabled || undefined,
        "data-selected": selected,
        "data-disabled": disabled || undefined,
        onClick: (event: MouseEvent<HTMLDivElement>) => {
            onClick?.(event);
            if (event.defaultPrevented || disabled) return;

            ac.select(
                value,
                label ?? (event.currentTarget.textContent?.trim() || value),
            );
            onSelect?.(value);
        },
        onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
            onPointerMove?.(event);
            if (!disabled) ac.setActive(event.currentTarget, false);
        },
        // A disabled option takes no pointer at all: a link inside it (`asChild`) can't be followed either.
        className: cn("data-disabled:pointer-events-none", className),
    };

    if (asChild) {
        return (
            <Slot {...itemProps} ref={ref as Ref<HTMLElement>}>
                {children}
            </Slot>
        );
    }

    return (
        <div {...itemProps} ref={ref}>
            {children}
        </div>
    );
}

AutocompleteItem.displayName = "AutocompleteItem";

/* -------------------------------------------------------------------------- */
/*  Exports                                                                   */
/* -------------------------------------------------------------------------- */

export {
    Autocomplete,
    AutocompleteSync,
    AutocompleteInput,
    AutocompleteClear,
    AutocompleteContent,
    AutocompleteItem,
    DropdownGroup as AutocompleteGroup,
    DropdownLabel as AutocompleteLabel,
    DropdownSeparator as AutocompleteSeparator,
};
