import { DEFAULT_REGISTRY_NAME, normalizeRegistryName } from "@/site/registry-name";
import { createPreference } from "@/site/preference";

const store = createPreference({ key: "registry-name", initial: DEFAULT_REGISTRY_NAME, parse: normalizeRegistryName });

/** The viewer's registry name, kept in this browser. The site's (from `.env`) until they set another, and on the server. */
export const useRegistryName = store.use;
export const setRegistryName = store.set;
export const clearRegistryName = store.clear;
