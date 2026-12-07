import { cn } from "@/lib/tools/cn.tools";

/**
 * Markup that `highlight()` made, in the frame the `.code` styles in `globals.css` expect. It has no hooks and no
 * browser APIs, so a Server Component and a client one can both draw it: the highlighting is done before either.
 */
export function HighlightedHtml({ html, className }: { html: string; className?: string }) {
  return (
    <div className={cn("code bg-white", className)}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
