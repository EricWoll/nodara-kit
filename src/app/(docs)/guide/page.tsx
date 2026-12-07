import { CodeBlock } from '@/site/code-block';
import { FrameworkTabs, type Framework } from '@/site/framework';
import { REGISTRY_BASE, REGISTRY_NAME } from '@/site/registry-config';
import { RegistryTable } from '@/site/registry-table';
import { Rich } from '@/site/rich';
import { SetupFields } from '@/site/setup-fields';
import { TocDrawer, TocRail } from '@/site/toc';
import type { Metadata } from 'next';

interface Code {
    file: string;
    code: string;
    lang?: 'tsx' | 'css' | 'ts' | 'bash' | 'json';
}

interface Block {
    id: string;
    title: string;
    text: string[];
    code?: Code;
    /**
     * What is different in a React app (React Router) and in a Next.js one, in tabs, after the text and code above. The
     * components are the same in both; only the parts that differ are written twice.
     */
    frameworks?: Record<Framework, { text?: string[]; code: Code }>;
    /** Show the table of registries under the text. */
    registries?: true;
    /**
     * What the site's `.env` says, as written: the registry's address and name. The viewer's import path and registry name
     * are not put in, on screen or in what Copy copies. The blocks before the setup fields are like this; the fields
     * and everything after them, and every other page, use the viewer's.
     */
    pinned?: true;
    /** Show the inputs for the viewer's import path and registry name under the text. */
    fields?: true;
}

/**
 * Two kinds of value are in the examples, and they come from different places:
 * - the registry address and name (`{base}`, `{ns}`, and the commands below) are written from `.env` through
 *   `site/registry-config.ts`, so the text can't say something else than the commands do;
 * - the viewer's: the import path (`@/` in an import) and their own registry name in place of the site's. `CodeBlock`,
 *   `Rich` and `CopyButton` put them in, from the header or the fields in this page, so what is copied needs no editing.
 *   See `site/setup.ts`.
 * The first block is `pinned`, so it always says what `.env` says. From the fields on, and everywhere else on the site,
 * what is shown is the viewer's.
 */
const fill = (s: string) =>
    s
        .replaceAll('{ns}', `@${REGISTRY_NAME}`)
        .replaceAll('{base}', REGISTRY_BASE);

const NS = `@${REGISTRY_NAME}`;

const BLOCKS: Block[] = [
    {
        id: 'registry',
        title: 'This site’s registry',
        pinned: true,
        text: [
            'You are able to register the library under any name you like. Put the file `components.json` in your project, and give the library a name. The examples here use the name you registered in the site settings, and every command and Copy button uses it too, so you can paste without editing.',
        ],
        code: {
            file: 'components.json',
            lang: 'json',
            code: `{
  "registries": {
    "${NS}": "${REGISTRY_BASE}/{name}.json"
  }
}`,
        },
    },
    {
        id: 'setup',
        title: 'Making the examples yours',
        fields: true,
        text: [
            'From here on, and on every other page, the examples are yours to adjust. The import path is what your imports start with, `@/` in `@/components/ui/dialog/dialog.components`. The registry name is the key you gave the library in your own `components.json`. Set them here, or from the header on any page, and every example, command and Copy button uses them, so you can paste without editing. They are kept in this browser.',
        ],
    },
    {
        id: 'installing',
        title: 'Installing',
        text: [
            'The library is distributed as shadcn registries. `shadcn add {ns}/components/dialog` copies the component into your project, with every item it imports and every package it needs. From then on the files are yours. `{ns}` is the name you register in `components.json`, step 3 of Getting started; without it, give the CLI the item’s URL.',
            'The CLI puts each file by its type, using the `aliases` in your `components.json`: components under `ui`, hooks under `hooks`, and tools, engines, state and contexts under `lib`. The imports inside the files are rewritten to match, so a project that keeps its UI in `@/shared/ui` works as it is.',
            'To update, run the same command again with `--overwrite`. `--dry-run` lists what would change first, and `--diff` shows how a file differs from yours.',
        ],
        code: {
            file: 'terminal',
            lang: 'bash',
            code: `# A component, with everything it imports.
npx shadcn@latest add ${NS}/components/dialog

# A hook, a tool, a state helper. Several go on one line.
npx shadcn@latest add ${NS}/hooks/use-drag ${NS}/tools/drag ${NS}/states/defaultable

# An engine, with its React layer.
npx shadcn@latest add ${NS}/engines/keyboard-engine

# Not registered: the same item, by its URL.
npx shadcn@latest add ${REGISTRY_BASE}/components/dialog.json`,
        },
    },
    {
        id: 'registries',
        title: 'The registries',
        registries: true,
        text: [
            'There is one registry per kind of thing, and each is its own file, so they can be served, versioned or restricted one by one. Items are named in kebab-case: `useDrag` is `use-drag` and `navigationBar` is `navigation-bar`.',
            '`{base}/<registry>/<item>.json` is the URL, and the URL works without registering the name. Each registry also publishes its list of items at `<registry>/registry.json`.',
        ],
    },
    {
        id: 'controlled',
        title: 'Controlled or uncontrolled',
        text: [
            'Every component with state follows one rule. Pass `value` and you own it: the component only reports changes through `onValueChange`. Pass `defaultValue` or nothing, and it keeps the state itself. The same goes for `open` and `onOpenChange`.',
            '`onValueChange` is called when the value changes, not when you pick the same thing again. If you need every pick, use the item’s `onSelect`.',
        ],
        code: {
            file: 'controlled.tsx',
            code: `// Uncontrolled: starts on "b" and looks after itself.
<Tabs defaultValue="b">…</Tabs>

// Controlled: you decide what the value is.
const [tab, setTab] = useState("b");
<Tabs value={tab} onValueChange={setTab}>…</Tabs>

// Open state works the same way.
<Dialog open={open} onOpenChange={setOpen}>…</Dialog>`,
        },
    },
    {
        id: 'aschild',
        title: 'asChild',
        text: [
            'A part that renders an element takes `asChild` when you want it to render yours instead. Its props, event handlers, classes and ref are merged into your element, and yours win where they conflict. Exactly one element child is required.',
            'This is how your own `Button` can open a dialog, and how a menu item becomes your router’s link. Only the link differs between React and Next.js: React Router’s `Link` takes `to`, and Next.js’s takes `href`.',
        ],
        code: {
            file: 'aschild.tsx',
            code: `<DialogTrigger asChild>
  <Button variant="outline">Open settings</Button>
</DialogTrigger>`,
        },
        frameworks: {
            react: {
                code: {
                    file: 'links.tsx',
                    code: `import { Link } from "react-router";

<DropdownItem asChild>
  <Link to="/settings">Settings</Link>
</DropdownItem>`,
                },
            },
            next: {
                code: {
                    file: 'links.tsx',
                    code: `import Link from "next/link";

<DropdownItem asChild>
  <Link href="/settings">Settings</Link>
</DropdownItem>`,
                },
            },
        },
    },
    {
        id: 'styling',
        title: 'Styling',
        text: [
            'The components ship unstyled. A part carries only the classes its behaviour needs: positioning and anchoring, overflow, a hit area, `touch-action`, `sr-only`, the stacking order a drag needs. There are no colours, borders, radii, shadows, spacing, type sizes, transitions or animations, so you style them in your own project, with whatever you style with.',
            'Every part takes `className`. It is merged with `tailwind-merge`, so a class you pass replaces a library one that sets the same thing (that includes the ones the behaviour needs, such as `overflow`, so leave those alone unless you mean it). Every part also has a `data-slot` to select it from plain CSS: `dialog-content`, `select-item`, `tabs-trigger`… A part that is two things at once (a Dropdown\'s list is also a Select\'s) names both, so match with `[data-slot~="select-content"]`.',
            'State is exposed as data attributes, so you style it from CSS without extra props: `data-state="open|closed|active|inactive"`, `data-selected`, `data-active` for the highlighted option, `data-disabled`, `data-side`. Popups also set the CSS variables `--anchor-width`, `--available-height` and `--available-width`, and take `--content-max-height` to cap their height. A dialog or drawer sets `--duration`, the time it waits before it unmounts, so an exit transition can match it.',
        ],
        code: {
            file: 'styling.tsx',
            code: `<TabsTrigger
  value="code"
  className="rounded-full px-3 data-[state=active]:bg-black data-[state=active]:text-white"
>
  Code
</TabsTrigger>

<AutocompleteItem
  value="paris"
  className="data-active:bg-blue-50 data-[selected=true]:font-bold"
>
  Paris
</AutocompleteItem>`,
        },
    },
    {
        id: 'skin',
        title: 'A stylesheet instead',
        text: [
            "The styling on this site is done with one stylesheet per component, in `src/site/skin/`, written against the `data-slot` names and the state attributes. It is not in the registry and nothing in the library imports it: it is an example to read or copy, not a theme to install. A demo's `className` still wins over it.",
        ],
        code: {
            file: 'tabs.css',
            lang: 'css',
            code: `[data-slot="tabs-list"] {
  display: inline-flex;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 0.75rem;
  background: var(--color-gray-100);
}

[data-slot="tabs-trigger"] {
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
}

[data-slot="tabs-trigger"][data-state="active"] {
  background: white;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
}`,
        },
    },
    {
        id: 'top-layer',
        title: 'The top layer',
        text: [
            'A modal `<dialog>` and an element with the `popover` attribute are drawn by the browser above everything else on the page, regardless of z-index, `overflow` or stacking contexts. These components use that for every popup: Dialog, Drawer, Dropdown, Select, Popover and the Autocomplete list.',
            'What that means for you: nothing is portaled, so context and styles reach popup content the way they reach any other child; something opened later stacks above something opened earlier, so a Select in a Dialog just works; and focus trapping, an inert background and focus restoration come from the browser.',
            'It needs a browser with the Popover API: Chrome 114, Safari 17 and Firefox 125 or later.',
        ],
    },
    {
        id: 'routing',
        title: 'React Router and Next.js',
        text: [
            'The components work in any React app, and nothing here is specific to one router. Two things come from yours: the current route, which the NavBar needs and is never guessed, and links. `NavItem` and the dropdown and autocomplete items take `asChild` with your router’s `Link`, and the breadcrumb takes it as `linkComponent` or `renderLink`. The two frameworks differ in how you read the route and what that link is called, so each has its own tab. Your choice is kept, and it applies to every tab like this on the site.',
        ],
        frameworks: {
            react: {
                text: [
                    'The `"use client"` line at the top of every file is a directive for frameworks with server components. In a Vite app it does nothing, so there is nothing to configure: import any component from anywhere, in either the `Dialog.Trigger` or the `DialogTrigger` form.',
                    'Read the route with `useLocation()` and pass it once. React Router’s `Link` calls its prop `to`, so the breadcrumb takes it through `renderLink`, which maps `href` to it.',
                ],
                code: {
                    file: 'src/root.tsx',
                    code: `import { Link, Outlet, useLocation } from "react-router";
import { NavBarProvider } from "@/components/ui/navigationBar/navigationBar.contexts";
import { BreadcrumbProvider } from "@/components/ui/breadcrumb/breadcrumb.contexts";

export function Root() {
  const { pathname } = useLocation();

  return (
    <NavBarProvider path={pathname}>
      <BreadcrumbProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>
        <Outlet />
      </BreadcrumbProvider>
    </NavBarProvider>
  );
}`,
                },
            },
            next: {
                text: [
                    'The `"use client"` line at the top of every file is what lets you import a component straight into a server component, a page or a layout, and use it as it is: `<Tabs defaultValue="code">` needs nothing more. What a server component can’t do is hand one a function, such as `onValueChange` or `linkComponent`. Those come from a client component of your own, a file that starts with `"use client"` too.',
                    'Read the route with `usePathname()` and pass it once. `next/link`’s `Link` calls its prop `href`, as the breadcrumb does, so the breadcrumb takes it as `linkComponent`.',
                ],
                code: {
                    file: 'src/components/shell.tsx',
                    code: `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavBarProvider } from "@/components/ui/navigationBar/navigationBar.contexts";
import { BreadcrumbProvider } from "@/components/ui/breadcrumb/breadcrumb.contexts";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <NavBarProvider path={usePathname()}>
      <BreadcrumbProvider linkComponent={Link}>{children}</BreadcrumbProvider>
    </NavBarProvider>
  );
}`,
                },
            },
        },
    },
    {
        id: 'a11y',
        title: 'Accessibility',
        text: [
            'Roles, `aria-expanded`, `aria-controls`, `aria-activedescendant` and the keyboard patterns are built in, and each page lists the keys for its component. What is left to you is names: give popups an `aria-label` or a title, and give icon-only buttons an `aria-label`. A few components warn in development when a name is missing.',
        ],
    },
];

function FrameworkPanel({ text, code }: { text?: string[]; code: Code }) {
    return (
        <>
            {text?.map((t) => (
                <p key={t} className="prose-doc mb-3">
                    <Rich text={fill(t)} />
                </p>
            ))}
            <CodeBlock code={code.code} file={code.file} lang={code.lang} />
        </>
    );
}

export const metadata: Metadata = {
    title: 'Guide',
    description:
        'Installing with the shadcn CLI, the registries, controlled and uncontrolled, asChild, styling hooks, the top layer, and using the components with React Router or Next.js. Set your import path to copy the examples as they are.',
};

export default function GuidePage() {
    const toc = BLOCKS.map((b) => ({ id: b.id, title: b.title }));

    return (
        <div className="flex w-full gap-12 px-5 py-10 md:px-8 md:py-14 2xl:px-12">
            <article className="min-w-0 flex-1 pb-24">
                <h1 className="h1 text-5xl sm:text-6xl">Guide</h1>
                <p className="mt-3 max-w-[40ch] text-xl text-quiet">
                    The few rules every component follows.
                </p>
                <p className="prose-doc mt-3 max-w-[60ch]">
                    They work in any React app, with React Router or with
                    Next.js. Where the two differ, the example has a tab for
                    each.
                </p>
                <div className="mt-6">
                    <TocDrawer items={toc} />
                </div>

                {BLOCKS.map((b) => (
                    <section
                        key={b.id}
                        id={b.id}
                        className="mt-14 scroll-mt-20"
                    >
                        <h2 className="h2 text-3xl">{b.title}</h2>
                        {b.text.map((t) => (
                            <p key={t} className="prose-doc mt-3">
                                <Rich text={fill(t)} pinned={b.pinned} />
                            </p>
                        ))}
                        {b.registries && <RegistryTable />}
                        {b.fields && (
                            <SetupFields className="mt-5 max-w-md rounded-md border border-rule bg-white p-4" />
                        )}
                        {b.code && (
                            <div className="mt-5">
                                <CodeBlock
                                    code={b.code.code}
                                    file={b.code.file}
                                    lang={b.code.lang}
                                    pinned={b.pinned}
                                />
                            </div>
                        )}
                        {b.frameworks && (
                            <FrameworkTabs
                                className="mt-5"
                                react={
                                    <FrameworkPanel {...b.frameworks.react} />
                                }
                                next={<FrameworkPanel {...b.frameworks.next} />}
                            />
                        )}
                    </section>
                ))}
            </article>
            <TocRail items={toc} />
        </div>
    );
}
