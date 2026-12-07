import manifestJson from "./api.generated/manifest.json";
import type { ComponentDoc } from "./types";

export interface ApiProp {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string;
}

interface RawInterface {
  file: string;
  description: string;
  extends: string[];
  native: string | null;
  props: ApiProp[];
}

export interface ApiPart {
  name: string;
  description: string;
  /** "This also takes every native <x> prop." */
  native: string | null;
  /** Other types it builds on, when not a native element. */
  extendsFrom: string[];
  props: ApiProp[];
  /** A function's signature. */
  signature?: string;
  /** What a function returns, when it is described by an interface. */
  returns: ApiProp[];
}

interface RawChunk {
  interfaces: Record<string, RawInterface>;
  components: Record<string, { file: string; description: string }>;
}

/** What `api.generated/manifest.json` says: the file each prop type and function is in. */
interface Manifest {
  interfaces: Record<string, string>;
  components: Record<string, string>;
}

/*
 * The props tables are many files, not one: a page needs only the few that its parts are in, and the others are never
 * read for it. `loadApi` imports those, and puts them here, where `getApiParts` reads them. This module is for Server
 * Components: the tables are read when the page is built, and the browser gets the finished page, not the data.
 * Each chunk is a dynamic import, so each is a file of its own in the server build too.
 */
const manifest = manifestJson as Manifest;

const interfaces: Record<string, RawInterface> = {};
const components: Record<string, { description: string }> = {};
const loaded = new Set<string>();

/** Pieces being read, so a page that is asked for twice at once reads each only once. */
const loading = new Map<string, Promise<void>>();

function loadChunk(key: string): Promise<void> {
  if (loaded.has(key)) return Promise.resolve();

  let pending = loading.get(key);
  if (!pending) {
    pending = (import(`./api.generated/chunks/${key}.json`) as Promise<{ default: RawChunk }>).then(
      ({ default: chunk }) => {
        Object.assign(interfaces, chunk.interfaces);
        Object.assign(components, chunk.components);
        loaded.add(key);
        loading.delete(key);
      },
      (error: unknown) => {
        // Not kept: the next page that needs it tries again.
        loading.delete(key);
        throw error;
      },
    );
    loading.set(key, pending);
  }
  return pending;
}

/**
 * Loads the props tables the given pages show. Call it, and wait for it, before `getApiParts` is called for them: the
 * page does it first, so it is drawn with its tables and not without them. What is loaded stays loaded.
 */
export async function loadApi(docs: ComponentDoc[]): Promise<void> {
  const { interfaces: interfaceFiles, components: componentFiles } = manifest;

  const keys = new Set<string>();
  for (const doc of docs) {
    for (const part of doc.parts) {
      const own = componentFiles[part.name];
      if (own) keys.add(own);

      for (const name of [...part.interfaces, ...(part.returns ?? [])]) {
        const key = interfaceFiles[name];
        if (key) keys.add(key);
      }
    }
  }

  await Promise.all([...keys].map(loadChunk));
}

function mergeProps(names: string[]) {
  const seen = new Set<string>();
  return names
    .map((name) => interfaces[name])
    .filter((i): i is RawInterface => Boolean(i))
    .flatMap((i) => i.props)
    .filter((p) => (seen.has(p.name) ? false : (seen.add(p.name), true)));
}

export function getApiParts(doc: ComponentDoc): ApiPart[] {
  return doc.parts.map((part) => {
    const merged = part.interfaces
      .map((name) => interfaces[name])
      .filter((i): i is RawInterface => Boolean(i));

    const props = mergeProps(part.interfaces);

    return {
      name: part.name,
      // A type has no function to describe it, so on the other kinds of page its own summary will do.
      description: components[part.name]?.description ?? (doc.kind && doc.kind !== "component" ? (merged.find((i) => i.description)?.description ?? "") : ""),
      native: merged.map((i) => i.native).find(Boolean) ?? null,
      extendsFrom: merged
        .flatMap((i) => i.extends)
        .filter((e) => !/ComponentProps</.test(e)),
      props,
      signature: part.signature,
      returns: mergeProps(part.returns ?? []),
    };
  });
}

/** Finds the documentation of a prop by name, searching the page's parts in order. */
export function findProp(parts: ApiPart[], name: string): { part: string; prop: ApiProp } | undefined {
  for (const part of parts) {
    const prop = part.props.find((p) => p.name === name);
    if (prop) return { part: part.name, prop };
  }
  return undefined;
}
