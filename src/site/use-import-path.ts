import { DEFAULT_IMPORT_PATH, normalizeImportPath } from "@/site/import-path";
import { createPreference } from "@/site/preference";

const store = createPreference({ key: "import-path", initial: DEFAULT_IMPORT_PATH, parse: normalizeImportPath });

/** The viewer's import path, kept in this browser. `@/` until they set another, and on the server. */
export const useImportPath = store.use;
export const setImportPath = store.set;
export const clearImportPath = store.clear;
