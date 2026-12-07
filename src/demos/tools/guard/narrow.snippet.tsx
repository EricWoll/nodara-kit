import { arrayOf, assertIs, isString, shape, type Guard } from "@/lib/tools/guard.tools";

const isUser = shape({ id: isString, email: isString });

// A guard narrows where it is asked...
export function emailsOf(value: unknown): string[] {
  return arrayOf(isUser)(value) ? value.map((user) => user.email) : [];
}

// ...and `assertIs` narrows what follows, or throws the message it was given.
export async function loadUsers(url: string) {
  const body: unknown = await (await fetch(url)).json();
  assertIs(arrayOf(isUser), body, `${url} didn’t return a list of users.`);
  return body; // { id: string; email: string }[]
}

// A guard of your own is a function with a type predicate. Anything that takes a Guard<T> takes it.
export const isEmail: Guard<string> = (value): value is string =>
  typeof value === "string" && value.includes("@");
