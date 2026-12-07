"use client";

import { BASE_PATH } from "@/site/config";

/** Anything that isn't a missing page is a bug, and says so. (A production build shows Next's generic message for an error from the server.) */
export default function RouteError({ error }: { error: Error & { digest?: string } }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6">
      <h1 className="h1 text-5xl">Something broke</h1>
      <p className="prose-doc">{error.message || "The page couldn’t be shown."}</p>
      {/* A plain link on purpose: the router may be what broke, and a full load starts it fresh. */}
      <a href={`${BASE_PATH}/`} className="w-fit text-signal underline underline-offset-4">
        Back to the overview
      </a>
    </main>
  );
}
