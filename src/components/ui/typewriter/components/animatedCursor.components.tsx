type AnimatedCursorProps = React.HTMLAttributes<HTMLSpanElement> & {
    options?: {
        isBlinking: boolean;
        isVisible: boolean;
        cursor: string;
    };
};

const defaultCursorOptions = {
    isBlinking: true,
    isVisible: true,
    cursor: "|",
};

/**
 * The cursor of a typewriter: one character, after the text.
 *
 * Unstyled: it is a plain `<span>`, and blinking is yours to draw. `options.isBlinking` is the state (the hook
 * is typing or not), shown as `data-blinking`; the keyframes and the width of a character are in
 * `src/site/skin/typewriter.css`, to copy. Style hooks: `data-slot="animated-cursor"`, `data-blinking`, `data-visible`.
 *
 * @param {Object} options - Cursor options
 * @param {React.HTMLAttributes<HTMLSpanElement>} props - Additional HTML span attributes
 *
 * @example
 * <AnimatedCursor cursor="_" isBlinking={true} />
 */
function AnimatedCursor({
    options = defaultCursorOptions,
    className,
    ...props
}: AnimatedCursorProps) {
    const { isBlinking, isVisible, cursor } = options;
    return (
        <span
            data-slot="animated-cursor"
            className={className}
            data-blinking={isBlinking}
            data-visible={isVisible}
            aria-hidden="true"
            {...props}
        >
            {isVisible ? cursor : ""}
        </span>
    );
}

AnimatedCursor.displayName = "AnimatedCursor";

export { type AnimatedCursorProps, AnimatedCursor };
