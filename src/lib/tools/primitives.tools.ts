// @docs-page

/**
 * IDs + narrowing helpers shared by the context normalizers.
 */

/**
 * crypto.randomUUID() only exists in secure contexts (https / localhost).
 * Plenty of internal tools are served over plain http on an intranet, where
 * it is undefined and the app dies. Don't rely on it blindly.
 */
export function newId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
