import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found" };

/** A page that doesn't exist: an address no route matches, or a `notFound()` from one that does. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6">
      <h1 className="h1 text-5xl">No such page</h1>
      <p className="prose-doc">That address doesn’t lead anywhere. Start from the overview, or press / on any page to search.</p>
      <Link href="/" className="w-fit text-signal underline underline-offset-4">
        Back to the overview
      </Link>
    </main>
  );
}
