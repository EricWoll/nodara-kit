// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type KeyDefinition<T> =
    | keyof T
    | { key: keyof T | string; weight: number };

export type MatchType = "partial" | "exact" | "partial-sensitive";

export interface SearchOptions<T> {
    keys?: ReadonlyArray<KeyDefinition<T> | string>;
    matchType?: MatchType;
    sortByScore?: boolean;
    queries?: ReadonlyArray<string | number | RegExp>;
    limit?: number;
    offset?: number;
}

export interface SearchMatch {
    key: string;
    value: unknown;
    score: number;
}

export interface SearchResult<T> {
    path: string;
    value: T;
    matches: SearchMatch[];
    score: number;
}

// ---------------------------------------------------------------------------
// Scoring constants
// ---------------------------------------------------------------------------

const SCORE_EXACT = 100;
const SCORE_PREFIX = 60;
const SCORE_SUBSTRING = 30;
const SCORE_SUBSTRING_SENSITIVE = 40;
const SCORE_REGEX = 50;
const SCORE_NUMBER = 100;

// ---------------------------------------------------------------------------
// Leaf extraction
// ---------------------------------------------------------------------------

type LeafValue = string | number | boolean;
type Leaf = readonly [path: string, value: LeafValue];

/** Pushes into one accumulator instead of building and flattening arrays per level. */
function collectLeaves(value: unknown, prefix: string, out: Leaf[]): Leaf[] {
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) {
            collectLeaves(value[i], prefix ? `${prefix}.${i}` : String(i), out);
        }
    } else if (value !== null && typeof value === "object") {
        const record = value as Record<string, unknown>;
        for (const k of Object.keys(record)) {
            collectLeaves(record[k], prefix ? `${prefix}.${k}` : k, out);
        }
    } else if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
    ) {
        out.push([prefix, value]);
    }
    return out;
}

/**
 * Leaves are cached by object identity, so the first search pays for the walk
 * and every later search is a flat loop.
 *
 * CONTRACT: items must be treated as immutable (React state already is).
 * Mutate an item in place after searching and you will get stale results;
 * copy-on-write instead. Items must also be acyclic (JSON-safe).
 */
const leafCache = new WeakMap<object, readonly Leaf[]>();

function getCachedLeaves(obj: object): readonly Leaf[] {
    let cached = leafCache.get(obj);
    if (!cached) {
        cached = collectLeaves(obj, "", []);
        leafCache.set(obj, cached);
    }
    return cached;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

type CompiledQuery =
    | { type: "string"; raw: string; normalized: string }
    | { type: "number"; raw: number }
    | { type: "regex"; raw: RegExp };

function compileQuery(q: string | number | RegExp): CompiledQuery {
    if (typeof q === "string") {
        return { type: "string", raw: q, normalized: q.toLowerCase() };
    }
    if (typeof q === "number") {
        return { type: "number", raw: q };
    }
    // /g and /y make .test() stateful (lastIndex) and silently skip matches.
    return {
        type: "regex",
        raw: new RegExp(q.source, q.flags.replace(/[gy]/g, "")),
    };
}

function isBlank(q: CompiledQuery): boolean {
    return q.type === "string" && q.raw.trim() === "";
}

function scoreValue(
    value: unknown,
    query: CompiledQuery,
    matchType: MatchType,
): number {
    if (query.type === "regex") {
        return typeof value === "string" && query.raw.test(value)
            ? SCORE_REGEX
            : 0;
    }

    if (query.type === "number") {
        return value === query.raw ? SCORE_NUMBER : 0;
    }

    // string query from here on
    if (typeof value === "number" || typeof value === "boolean") {
        const text = String(value);
        // "exact" must mean exact for numbers too, not a substring match.
        if (matchType === "exact") return text === query.raw ? SCORE_EXACT : 0;
        return text.toLowerCase().includes(query.normalized)
            ? SCORE_SUBSTRING
            : 0;
    }

    if (typeof value !== "string") return 0;

    if (matchType === "exact") {
        return value === query.raw ? SCORE_EXACT : 0;
    }

    if (matchType === "partial-sensitive") {
        if (value === query.raw) return SCORE_EXACT;
        if (value.startsWith(query.raw)) return SCORE_PREFIX;
        if (value.includes(query.raw)) return SCORE_SUBSTRING_SENSITIVE;
        return 0;
    }

    const lowered = value.toLowerCase();

    if (lowered === query.normalized) return SCORE_EXACT;
    if (lowered.startsWith(query.normalized)) return SCORE_PREFIX;
    if (lowered.includes(query.normalized)) return SCORE_SUBSTRING;

    return 0;
}

// ---------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------

interface ResolvedKey {
    path: string;
    /** Pre-split once, not once per item per key. */
    segments: readonly string[];
    weight: number;
}

function resolveKeyDefinition<T>(def: KeyDefinition<T> | string): ResolvedKey {
    const isWeighted = typeof def === "object" && def !== null && "key" in def;
    const path = String(isWeighted ? def.key : def);
    return {
        path,
        segments: path.split("."),
        weight: isWeighted ? def.weight : 1,
    };
}

function resolvePath(obj: unknown, segments: readonly string[]): unknown {
    let current = obj;
    for (const segment of segments) {
        if (current === null || typeof current !== "object") return undefined;
        current = (current as Record<string, unknown>)[segment];
    }
    return current;
}

// ---------------------------------------------------------------------------
// Per-item scoring
// ---------------------------------------------------------------------------

function collectHits(
    item: object,
    queries: readonly CompiledQuery[],
    keys: readonly ResolvedKey[] | null,
    matchType: MatchType,
): SearchMatch[] {
    const hits: SearchMatch[] = [];

    for (const q of queries) {
        if (keys === null) {
            for (const [path, value] of getCachedLeaves(item)) {
                const score = scoreValue(value, q, matchType);
                if (score > 0) hits.push({ key: path, value, score });
            }
            continue;
        }

        for (const { path, segments, weight } of keys) {
            const resolved = resolvePath(item, segments);
            if (resolved == null) continue;

            let best = 0;
            let bestValue: unknown;

            if (typeof resolved === "object") {
                for (const [, value] of getCachedLeaves(resolved)) {
                    const score = scoreValue(value, q, matchType);
                    if (score > best) {
                        best = score;
                        bestValue = value;
                    }
                }
            } else {
                best = scoreValue(resolved, q, matchType);
                bestValue = resolved;
            }

            if (best > 0) {
                hits.push({
                    key: path,
                    value: bestValue,
                    score: best * weight,
                });
            }
        }
    }

    return hits;
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------

/**
 * `T extends object`, not `Record<string, unknown>`: interfaces have no index
 * signature and are NOT assignable to Record<string, unknown>, so the old
 * constraint rejected perfectly good `interface` types.
 */
export function searchJsonAdvanced<T extends object>(
    data: ReadonlyArray<T>,
    query: string | number | RegExp,
    options: SearchOptions<T> = {},
): SearchResult<T>[] {
    const {
        keys,
        matchType = "partial",
        sortByScore = true,
        queries: multiQueries,
        limit = 0,
        offset = 0,
    } = options;

    // Blank string queries carry no information. Drop them so "" mixed in with
    // real queries doesn't match every leaf of every item.
    const queries = (
        multiQueries && multiQueries.length > 0 ? multiQueries : [query]
    )
        .map(compileQuery)
        .filter((q) => !isBlank(q));

    const start = Math.max(0, offset);

    // ALL search: nothing to score or sort, so only build the requested window.
    if (queries.length === 0) {
        const end =
            limit > 0 ? Math.min(data.length, start + limit) : data.length;
        const all: SearchResult<T>[] = [];
        for (let i = start; i < end; i++) {
            all.push({
                path: String(i),
                value: data[i],
                matches: [],
                score: 0,
            });
        }
        return all;
    }

    const resolvedKeys =
        keys && keys.length > 0 ? keys.map(resolveKeyDefinition) : null;

    const results: SearchResult<T>[] = [];

    for (let index = 0; index < data.length; index++) {
        const item = data[index];
        const hits = collectHits(item, queries, resolvedKeys, matchType);
        if (hits.length === 0) continue;

        const byKey = new Map<string, SearchMatch>();
        let score = 0;

        for (const hit of hits) {
            score += hit.score;
            const existing = byKey.get(hit.key);
            if (!existing || hit.score > existing.score)
                byKey.set(hit.key, hit);
        }

        results.push({
            path: String(index),
            value: item,
            matches: Array.from(byKey.values()),
            score,
        });
    }

    // Array.prototype.sort is stable (ES2019), so ties keep input order
    // without the old index-decorating pass.
    if (sortByScore) results.sort((a, b) => b.score - a.score);

    return limit > 0
        ? results.slice(start, start + limit)
        : results.slice(start);
}
