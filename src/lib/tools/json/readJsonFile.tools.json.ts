/**
 * Blob.text() is the platform's promise-based FileReader. It also rejects with
 * a real error instead of a ProgressEvent. (Very old jsdom lacks it; polyfill
 * or upgrade in tests.)
 */
export function readFileAsText(file: Blob): Promise<string> {
    return file.text();
}

/** JSON.parse throws "Unexpected token < in JSON at position 0". Users deserve better. */
export function parseJSON(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        throw new Error("The file is not valid JSON.");
    }
}

export const DEFAULT_MAX_JSON_BYTES = 10 * 1024 * 1024;

/**
 * Reads and parses a JSON file. Returns `unknown` on purpose: run it through a
 * normalizer/validator rather than casting it to a type you hope it is.
 */
export async function readJSONFile(
    file: Blob,
    maxBytes: number = DEFAULT_MAX_JSON_BYTES,
): Promise<unknown> {
    if (file.size > maxBytes) {
        const limitMb = Math.round(maxBytes / (1024 * 1024));
        throw new Error(`The file is too large (limit ${limitMb} MB).`);
    }
    return parseJSON(await readFileAsText(file));
}
