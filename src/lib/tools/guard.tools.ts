// @docs-page
import { isRecord } from "@/lib/tools/primitives.tools";

/**
 * Tiny composable runtime guards. The static type is INFERRED from the
 * runtime check, so the two can never drift apart, and there is no `as any`.
 *
 *   const isRow = shape({ name: isString, ext: optional(isString) });
 *   const isFile = arrayOf(isRow);
 *   // isFile: Guard<Array<{ name: string; ext: string | undefined }>>
 */
export type Guard<T> = (value: unknown) => value is T;

export const isString: Guard<string> = (value): value is string =>
  typeof value === "string";

export const isNumber: Guard<number> = (value): value is number =>
  typeof value === "number" && Number.isFinite(value);

export const isBoolean: Guard<boolean> = (value): value is boolean =>
  typeof value === "boolean";

/** Accepts the value or `undefined`, i.e. a missing key. */
export function optional<T>(guard: Guard<T>): Guard<T | undefined> {
  return (value): value is T | undefined => value === undefined || guard(value);
}

export function arrayOf<T>(guard: Guard<T>): Guard<T[]> {
  return (value): value is T[] => Array.isArray(value) && value.every(guard);
}

type Schema = Record<string, Guard<unknown>>;

type Infer<S extends Schema> = {
  [K in keyof S]: S[K] extends Guard<infer U> ? U : never;
};

/** Object with at least these keys. Extra keys are allowed (and ignored). */
export function shape<S extends Schema>(schema: S): Guard<Infer<S>> {
  const entries = Object.entries(schema);
  return (value): value is Infer<S> =>
    isRecord(value) && entries.every(([key, guard]) => guard(value[key]));
}

/** Throws `message` unless `value` passes `guard`. Narrows `value` afterwards. */
export function assertIs<T>(
  guard: Guard<T>,
  value: unknown,
  message: string,
): asserts value is T {
  if (!guard(value)) throw new Error(message);
}
