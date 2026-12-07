import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/site/config";
import "@/styles/globals.css";

/** The page's title reads "Page · Native UI", and the overview's is just the site's name. */
export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

/** The document. The page frame (sidebar, header, search) is the `(docs)` layout's, so a demo's own page doesn't have it. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
