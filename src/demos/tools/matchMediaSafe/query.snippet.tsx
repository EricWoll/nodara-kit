import { matchMediaSafe } from "@/lib/tools/matchMedia.tools";

// Safe on the server, in jsdom and in web views without matchMedia: it is null there.
export const prefersReducedMotion = () => matchMediaSafe("(prefers-reduced-motion: reduce)")?.matches ?? false;

export function onDesktopChange(listener: (isDesktop: boolean) => void) {
  const query = matchMediaSafe("(min-width: 48rem)");
  if (!query) return () => {}; // nothing to subscribe to

  const handle = () => listener(query.matches);
  query.addEventListener("change", handle);
  handle();

  return () => query.removeEventListener("change", handle);
}

// In a component, prefer useMediaQuery: it does this and re-renders safely.
