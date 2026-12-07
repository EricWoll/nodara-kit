// @docs-page
"use client";

import { Search, X } from "lucide-react";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    type ChangeEvent,
    type ComponentProps,
    type CompositionEvent,
    type KeyboardEvent,
    type MouseEvent,
} from "react";

import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";
import { useControllableState } from "@/hooks/useControllableState.hooks";

export interface SearchBarProps
    extends Omit<
        ComponentProps<"input">,
        "value" | "defaultValue" | "onChange" | "type" | "className"
    > {
    /** Run the search. Gets the text in the box. */
    onSearch: (value: string) => void;

    /** Controlled text. Pair it with `onValueChange`. */
    value?: string;

    /** Initial text when uncontrolled. @default "" */
    defaultValue?: string;

    /** Called on every edit, including when the clear button empties the box. */
    onValueChange?: (value: string) => void;

    /**
     * When the search runs.
     * - `"submit"`: only on Enter or a click on the search icon.
     * - `"change"`: also on every edit (see `debounce`). Enter and the icon still work.
     *
     * @default "submit"
     */
    searchOn?: "submit" | "change";

    /**
     * With `searchOn="change"`: wait this many ms after the last keystroke
     * before searching. Enter and the icon search immediately. `0` searches on
     * every keystroke.
     *
     * @default 0
     */
    debounce?: number;

    /**
     * Don't search when the box is empty or only whitespace: that query never
     * reaches `onSearch`, so reset your results in `onClear`. Off by default,
     * so clearing the text by hand or searching an empty box still calls
     * `onSearch("")`.
     *
     * @default false
     */
    preventEmpty?: boolean;

    /** The clear button was pressed. The box is already empty. It does not call `onSearch`. */
    onClear?: () => void;

    /** Classes for the outer wrapper (`data-slot="search-bar"`): the box that holds the buttons and the input. */
    className?: string;

    /** Styles the `<input>` itself. */
    inputClassName?: string;
}

/**
 * A search field with a search button and a clear button. Every other prop
 * (`placeholder`, `name`, `disabled`, `autoFocus`, `aria-label`, event
 * handlers, `ref`) goes to the `<input>`.
 *
 * Enter doesn't call `preventDefault`, so inside a `<form>` it also submits
 * the form. Call `event.preventDefault()` in your own `onKeyDown` to stop that
 * (and the search) from happening.
 *
 * Unstyled. Style hooks: `data-slot` (`search-bar` on the wrapper, `search-bar-search` on the search button,
 * `search-bar-input`, `search-bar-clear`, and `search-bar-icon` on the two icons) and `data-disabled` on the
 * wrapper. The wrapper is the field: put the border, radius and a `focus-within:` ring on it.
 *
 * @example
 * // Search when the user presses Enter.
 * <SearchBar onSearch={setQuery} />
 *
 * @example
 * // Live search, 300 ms after they stop typing.
 * <SearchBar searchOn="change" debounce={300} onSearch={setQuery} onClear={() => setQuery("")} />
 *
 * @example
 * // Controlled.
 * <SearchBar value={text} onValueChange={setText} onSearch={run} />
 */
function SearchBar({
    onSearch,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    searchOn = "submit",
    debounce = 0,
    preventEmpty = false,
    onClear,
    className,
    inputClassName,
    placeholder = "Search…",
    disabled = false,
    onKeyDown,
    ref,
    ...props
}: SearchBarProps) {
    const [value, setValue] = useControllableState({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRef = useMemo(
        () => mergeRefs<HTMLInputElement>(inputRef, ref),
        [ref],
    );

    // A pending debounced search must see the latest callback and options.
    const latest = useRef({ onSearch, preventEmpty });
    useEffect(() => {
        latest.current = { onSearch, preventEmpty };
    });

    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const composing = useRef(false);
    const skippedWhileComposing = useRef(false);

    const cancelPending = useCallback(() => {
        clearTimeout(timer.current);
        timer.current = undefined;
    }, []);

    useEffect(() => cancelPending, [cancelPending]);

    const search = useCallback(
        (query: string) => {
            cancelPending();
            if (latest.current.preventEmpty && query.trim() === "") return;
            latest.current.onSearch(query);
        },
        [cancelPending],
    );

    const searchAfterEdit = (query: string) => {
        cancelPending();

        if (debounce > 0) {
            timer.current = setTimeout(() => search(query), debounce);
        } else {
            search(query);
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value;
        setValue(next);

        if (searchOn !== "change") return;

        // Half-typed IME text (Japanese, Chinese, Korean) isn't a query yet.
        if (composing.current) {
            skippedWhileComposing.current = true;
            return;
        }

        searchAfterEdit(next);
    };

    const handleCompositionEnd = (
        event: CompositionEvent<HTMLInputElement>,
    ) => {
        composing.current = false;

        if (searchOn === "change" && skippedWhileComposing.current) {
            skippedWhileComposing.current = false;
            searchAfterEdit(event.currentTarget.value);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;

        // Enter that confirms an IME candidate is not a submit.
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            search(value);
        }
    };

    const clear = (event: MouseEvent<HTMLButtonElement>) => {
        if (event.defaultPrevented) return;

        cancelPending();
        setValue("");
        onClear?.();
        inputRef.current?.focus();
    };

    return (
        <div
            data-slot="search-bar"
            role="search"
            data-disabled={disabled || undefined}
            className={className}
        >
            <button
                data-slot="search-bar-search"
                type="button"
                aria-label="Search"
                disabled={disabled}
                onClick={() => {
                    search(value);
                    inputRef.current?.focus();
                }}
            >
                <Search data-slot="search-bar-icon" aria-hidden />
            </button>

            <input
                data-slot="search-bar-input"
                aria-label="Search"
                autoComplete="off"
                enterKeyHint="search"
                {...props}
                ref={setRef}
                type="text"
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onCompositionStart={(event) => {
                    props.onCompositionStart?.(event);
                    composing.current = true;
                }}
                onCompositionEnd={(event) => {
                    props.onCompositionEnd?.(event);
                    handleCompositionEnd(event);
                }}
                className={inputClassName}
            />

            {value !== "" && !disabled && (
                <button
                    data-slot="search-bar-clear"
                    type="button"
                    aria-label="Clear search"
                    // Keep focus in the input while pressing the button.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={clear}
                >
                    <X data-slot="search-bar-icon" aria-hidden />
                </button>
            )}
        </div>
    );
}

SearchBar.displayName = "SearchBar";

export { SearchBar };

/** Drop-in for the old `import SearchBar from ...`. Prefer the named export. */
export default SearchBar;
