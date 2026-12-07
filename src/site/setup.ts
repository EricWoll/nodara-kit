import { hasImportPath, withImportPath } from "@/site/import-path";
import { hasRegistryName, withRegistryName } from "@/site/registry-name";

/**
 * What the viewer can set so that the examples need no editing: the import path (`@/`) and the registry name
 * (`@challenges`). Plain functions, so a Server Component can ask `hasSetup` whether a piece of text has either in it,
 * and decide to draw it with a client component that puts the viewer's in.
 */
export interface Setup {
  importPath: string;
  registryName: string;
}

export const hasSetup = (text: string) => hasImportPath(text) || hasRegistryName(text);

export const withSetup = (text: string, { importPath, registryName }: Setup) =>
  withRegistryName(withImportPath(text, importPath), registryName);
