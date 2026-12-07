export const SITE_NAME = 'Nodara Kit';

/** Matches the header's `h-14`. The nav bar starts below it. */
export const HEADER_HEIGHT = '3.5rem';

/**
 * The path the site is hosted under, or "" for the root: `NEXT_PUBLIC_BASE_PATH`, which `next.config.ts` also gives to
 * Next as `basePath`. Next adds it to its own links; this is for an address written out by hand, like an iframe's.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const SITE_DESCRIPTION =
    'React components built on what the browser already does: native dialog, Popover API, no portals, no z-index. Works in any React app, with React Router or Next.js. Live demos and copy-paste source.';
