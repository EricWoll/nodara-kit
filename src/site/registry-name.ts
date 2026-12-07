/**
 * The registry name: what a project calls the library in `components.json`, the `@challenges` of
 * `shadcn add @challenges/components/dialog`. The site is built with the name from `PROJECT_REGISTRY_NAME` in `.env`
 * (`next.config.ts` publishes it as NEXT_PUBLIC_REGISTRY_NAME, so a browser bundle knows it too), and the pages say
 * it that way. A viewer who registered the library under another name can say so, and what they see and copy uses
 * theirs. The registry address is not theirs to change: it is where this site's files are.
 *
 * Only plain functions, so a Server Component can use `hasRegistryName`; the viewer's choice is in
 * `use-registry-name.ts`.
 */

export const DEFAULT_REGISTRY_NAME =
    process.env.NEXT_PUBLIC_REGISTRY_NAME || 'nodara-kit';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `@challenges` in the text, but not the start of a longer name (`@challenges-ui`). */
const REGISTRY_NAME = new RegExp(
    `@${escape(DEFAULT_REGISTRY_NAME)}(?![\\w-])`,
    'g',
);

/** Does the text have the registry's name in it that `withRegistryName` would change? */
export const hasRegistryName = (text: string) =>
    text.search(REGISTRY_NAME) !== -1;

/** The text with the viewer's registry name where the pages say the site's. */
export function withRegistryName(text: string, registryName: string): string {
    if (registryName === DEFAULT_REGISTRY_NAME) return text;
    return text.replace(REGISTRY_NAME, () => `@${registryName}`);
}

/** A name is letters, digits, `-` and `_`, starting with a letter or digit, the way the CLI reads `@name/item`. */
const VALID = /^[A-Za-z0-9][\w-]{0,38}$/;

/** What a viewer typed as the name to store (`@acme` is `acme`), or `null` when it can't be one. */
export function normalizeRegistryName(raw: string): string | null {
    const typed = raw.trim().replace(/^@/, '');
    return VALID.test(typed) ? typed : null;
}
