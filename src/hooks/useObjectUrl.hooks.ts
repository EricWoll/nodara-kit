// @docs-page
"use client";

import { useEffect, useState } from "react";

/**
 * A URL for showing a file you hold (`<img src>`, `<video src>`, `<a href download>`), which is given back when
 * it is no longer needed. `URL.createObjectURL` keeps the file in memory until it is revoked, so a preview
 * made in render, or in an effect that forgets to clean up, holds every file it was ever shown.
 *
 * It is `null` on the server, on the first render and whenever there is no file, and it is never a URL that
 * has been revoked: when the file changes, the old URL is gone in the same render the file is.
 *
 * @example
 * function Thumbnail({ file }: { file: File }) {
 *     const src = useObjectUrl(file);
 *     return src ? <img src={src} alt="" /> : null;
 * }
 */
export function useObjectUrl(blob: Blob | null | undefined): string | null {
    // Keyed by the file it was made for, so a new file never shows through the last one's URL.
    const [made, setMade] = useState<{ blob: Blob; url: string } | null>(null);

    useEffect(() => {
        if (!blob || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return;

        const url = URL.createObjectURL(blob);
        setMade({ blob, url });

        return () => URL.revokeObjectURL(url);
    }, [blob]);

    return blob && made?.blob === blob ? made.url : null;
}

export default useObjectUrl;
