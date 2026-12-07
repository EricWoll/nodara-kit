// @docs-page

/**
 * Immutable list helpers.
 *
 * Both return the ORIGINAL array reference when nothing changed, so reducers
 * can bail out and React skips the re-render.
 *
 * They default to an `id` key. Pass a key as the last argument for records
 * identified by something else (e.g. `dailyId`).
 */

export function updateById<T extends { id: string }>(
  list: T[],
  id: string,
  patch: Partial<Omit<T, "id">>,
): T[];
export function updateById<T extends object, K extends keyof T>(
  list: T[],
  id: T[K],
  patch: Partial<Omit<T, K>>,
  key: K,
): T[];
export function updateById<T extends object>(
  list: T[],
  id: unknown,
  patch: Partial<T>,
  key: keyof T = "id" as keyof T,
): T[] {
  const index = list.findIndex((item) => item[key] === id);
  if (index === -1) return list;

  const next = list.slice();
  next[index] = { ...list[index], ...patch };
  return next;
}

export function removeById<T extends { id: string }>(
  list: T[],
  id: string,
): T[];
export function removeById<T extends object, K extends keyof T>(
  list: T[],
  id: T[K],
  key: K,
): T[];
export function removeById<T extends object>(
  list: T[],
  id: unknown,
  key: keyof T = "id" as keyof T,
): T[] {
  const index = list.findIndex((item) => item[key] === id);
  if (index === -1) return list;

  return list.filter((_, i) => i !== index);
}
