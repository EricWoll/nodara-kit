import { useImportPath } from "@/site/use-import-path";
import { useRegistryName } from "@/site/use-registry-name";
import type { Setup } from "@/site/setup";

/** The viewer's import path and registry name. Client components only. */
export function useSetup(): Setup {
  return { importPath: useImportPath(), registryName: useRegistryName() };
}
