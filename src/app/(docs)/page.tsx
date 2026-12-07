import Link from "next/link";
import { docs } from "@/content";
import { buildSearchIndex } from "@/content/search";
import { CodeBlock } from "@/site/code-block";
import { ShadcnCommand, ShadcnInitCommand } from "@/site/install-command";
import { Rich } from "@/site/rich";
import { SearchBox } from "@/site/search-box";
import { REGISTRY_BASE, REGISTRY_NAME } from "@/site/registry-config";
import { FrameworkTabs } from "@/site/framework";
import { SetupText } from "@/site/setup-html";
import { ICONS } from "@/site/icons";

const PRINCIPLES = [
  {
    title: "Stacking without z-index",
    text: "Every popup renders in the browser’s top layer, right where you wrote it. Something opened later sits above something opened earlier, even inside a modal dialog. There is no portal to mount and no z-index to tune.",
    file: "profile-dialog.tsx",
    code: `<Dialog>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent>
    {/* This list opens above the dialog. */}
    <Select options={ROLES}>
      <SelectTrigger />
      <SelectContent />
    </Select>
  </DialogContent>
</Dialog>`,
  },
  {
    title: "Controlled, or not",
    text: "Every component that holds state takes `value` and `onValueChange`, or `defaultValue` when you’d rather it kept the state itself. Opening and closing work the same way with `open`.",
    file: "tabs.tsx",
    code: `// It keeps its own state.
<Tabs defaultValue="code">…</Tabs>

// You keep it.
<Tabs value={tab} onValueChange={setTab}>…</Tabs>`,
  },
  {
    title: "Your element, their behaviour",
    text: "`asChild` makes a part render the element you give it, with its props, handlers and ref merged in. Use your router’s link, your own button, anything.",
    file: "links.tsx",
    code: `// Your router’s Link: Next.js’s takes href, React Router’s takes to.
<DropdownItem asChild>
  <Link href="/settings">Settings</Link>
</DropdownItem>

<NavItem href="/billing" icon={<CreditCard />} asChild>
  <Link href="/billing">Billing</Link>
</NavItem>`,
  },
  {
    title: "Parts you assemble",
    text: "Each component is a handful of small parts. You decide the markup and the order, and the parts find each other through context. Every part forwards its props to the element it renders.",
    file: "account-menu.tsx",
    code: `<Dropdown>
  <DropdownTrigger>Account</DropdownTrigger>
  <DropdownContent>
    <DropdownItem onSelect={openProfile}>Profile</DropdownItem>
    <DropdownSeparator />
    <DropdownItem onSelect={signOut}>Sign out</DropdownItem>
  </DropdownContent>
</Dropdown>`,
  },
];

const THIS_SITE: [component: string, href: string, text: string][] = [
  ["NavBar", "/components/navigation-bar", "The sidebar and its toggle. It collapses to icons between 48rem and 64rem and opens as a drawer below that. Resize the window."],
  ["Autocomplete", "/components/autocomplete", "Search. Press `/` on any page."],
  ["Tabs", "/components/tabs", "The switch between a demo and its code."],
  ["Select", "/components/select", "The package manager picker below, and the window width picker on the NavBar demos."],
  ["SearchBar", "/components/search-bar", "The prop filter in every API reference."],
  ["Progress", "/components/progress", "The line under the header that fills as you scroll."],
  ["Drawer", "/components/drawer", "The contents list on small screens."],
  ["Dialog", "/components/dialog", "The keyboard shortcuts. Press `?`."],
  ["Popover", "/components/popover", "The prop chips above each demo (hover one), and the Related list at the top of a page."],
  ["Dropdown", "/components/dropdown", "The list of sibling pages under the current breadcrumb."],
  ["Slot", "/components/slot", "Behind every `asChild`, so the nav items are real router links. Here they are Next.js’s `Link`; React Router’s works the same way."],
];

const INDEX = buildSearchIndex();

export default function Home() {
  const index = INDEX;

  return (
    <div className="w-full px-5 py-14 md:px-8 md:py-20 2xl:px-12">
      <section aria-labelledby="hero">
        <h1 id="hero" className="display max-w-[11ch] text-[clamp(3.5rem,11vw,8.5rem)]">
          Let the browser do the hard parts.
        </h1>
        <p className="prose-doc mt-8 max-w-[62ch] text-lg">
          Dialogs, popovers, menus, lists and tabs for React, built on the native <code>&lt;dialog&gt;</code> and Popover API. No portals, no z-index, no
          focus-trap library. They work in any React app, with React Router or with Next.js. Copy the source into your project and it is yours.
        </p>

        <div className="mt-10 max-w-xl">
          <SearchBox index={index} size="hero" />
        </div>
        <p className="mt-4 text-sm text-quiet">
          Start with{" "}
          {["dialog", "autocomplete", "select", "tabs"].map((slug, i, all) => (
            <span key={slug}>
              <Link href={`/components/${slug}`} className="text-signal underline underline-offset-4">
                {docs.find((d) => d.slug === slug)?.name ?? slug}
              </Link>
              {i < all.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
      </section>

      <section aria-labelledby="principles" className="mt-28">
        <h2 id="principles" className="h2 text-3xl">
          How they are built
        </h2>
        <div className="mt-8 divide-y divide-rule border-y border-rule">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="grid gap-6 py-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-14">
              <div>
                <h3 className="h2 text-xl">{p.title}</h3>
                <p className="prose-doc mt-2">
                  <Rich text={p.text} />
                </p>
              </div>
              <CodeBlock code={p.code} file={p.file} />
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="components" className="mt-28">
        <h2 id="components" className="h2 text-3xl">
          Components
        </h2>
        <ul className="mt-6 grid gap-x-12 border-t border-rule md:grid-cols-2 2xl:grid-cols-3">
          {docs.map((d) => {
            const Icon = ICONS[d.icon];
            return (
              <li key={d.slug} className="border-b border-rule">
                <Link href={`/components/${d.slug}`} className="group flex items-start gap-4 py-4">
                  <Icon className="mt-1 size-5 shrink-0 text-quiet group-hover:text-signal" aria-hidden />
                  <span>
                    <span className="h2 block text-xl group-hover:text-signal">{d.name}</span>
                    <span className="block text-sm text-quiet">{d.tagline}</span>
                    <span className="mt-0.5 block text-xs text-quiet">
                      {d.sections.length} {d.sections.length === 1 ? "demo" : "demos"}, {d.parts.length} {d.parts.length === 1 ? "part" : "parts"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="dogfood" className="mt-28">
        <h2 id="dogfood" className="h2 text-3xl">
          This site is made from them
        </h2>
        <p className="prose-doc mt-2">Nothing here is a second implementation. If a component were awkward to use, this site would be the first to feel it.</p>
        <dl className="mt-6 grid gap-x-12 border-t border-rule md:grid-cols-[11rem_1fr]">
          {THIS_SITE.map(([name, href, text]) => (
            <div key={name} className="contents">
              <dt className="border-b border-rule pt-3 pb-1 md:py-3">
                <Link href={href} className="h2 text-lg hover:text-signal">
                  {name}
                </Link>
              </dt>
              <dd className="prose-doc border-b border-rule pb-3 md:py-3">
                <Rich text={text} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="start" aria-labelledby="start-title" className="mt-28 scroll-mt-20">
        <h2 id="start-title" className="h2 text-3xl">
          Getting started
        </h2>
        <p className="prose-doc mt-2">
          Everything is distributed through the shadcn CLI: it copies the source into your project, along with the other parts it imports, so you own it from
          then on. It is five steps once, and one command after that. Where React and Next.js differ, the step has a tab for each. If your imports
          don’t start with <code>@/</code>, set your import path in the header and every example on this site follows.
        </p>
        <ol className="mt-8 grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-10">
          <li>
            <h3 className="h2 text-xl">
              1. Point{" "}
              <code>
                <SetupText text="@/" />
              </code>{" "}
              at your source folder
            </h3>
            <p className="prose-doc mt-1 mb-3">
              The CLI, and every import in these files, go through one alias, <code>@/</code> unless you set your import path to another. It is set in your
              type checker’s <code>paths</code>, and in your bundler if the bundler doesn’t read them.
            </p>
            <FrameworkTabs
              react={
                <>
                  <p className="prose-doc mb-3">
                    In Vite it is set in two places: <code>resolve.alias</code> for the bundler and <code>paths</code> for the type checker. The components warn
                    about misuse while you develop, behind <code>process.env.NODE_ENV</code>, which Vite doesn’t define for your own code, so define it too.
                  </p>
                  <div className="grid gap-4">
                    <CodeBlock
                      file="vite.config.ts"
                      code={`import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  define: { "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development") },
}));`}
                    />
                    <CodeBlock
                      file="tsconfig.json"
                      lang="json"
                      code={`{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}`}
                    />
                  </div>
                </>
              }
              next={
                <>
                  <p className="prose-doc mb-3">
                    <code>create-next-app</code> sets it up for you. If your project doesn’t have it, add <code>paths</code> to <code>tsconfig.json</code>, and
                    Next.js reads it for the bundler too. The components warn about misuse while you develop, behind <code>process.env.NODE_ENV</code>, which
                    Next.js defines, so there is nothing else to configure.
                  </p>
                  <CodeBlock
                    file="tsconfig.json"
                    lang="json"
                    code={`{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}`}
                  />
                </>
              }
            />
          </li>
          <li>
            <h3 className="h2 text-xl">2. Set up the shadcn CLI</h3>
            <p className="prose-doc mt-1 mb-3">
              It writes <code>components.json</code>, which says where each kind of file goes. Skip this if your project already has one.
            </p>
            <ShadcnInitCommand />
          </li>
          <li>
            <h3 className="h2 text-xl">3. Register the library</h3>
            <p className="prose-doc mt-1 mb-3">
              Add it to <code>components.json</code>, under a name of your choice (set your registry name in the header and every command here uses it). With the name{" "}
              <code>
                <SetupText text={`@${REGISTRY_NAME}`} />
              </code>
              ,{" "}
              <code>
                <SetupText text={`@${REGISTRY_NAME}/components/dialog`} />
              </code>{" "}
              is <code>{REGISTRY_BASE}/components/dialog.json</code>. (Prefer not to edit the file? Every
              page also shows the same command with the URL.)
            </p>
            <CodeBlock
              file="components.json"
              lang="json"
              code={`{
  "registries": {
    "@${REGISTRY_NAME}": "${REGISTRY_BASE}/{name}.json"
  }
}`}
            />
          </li>
          <li>
            <h3 className="h2 text-xl">4. Add what you want</h3>
            <p className="prose-doc mt-1 mb-3">
              Each page has its own command. Everything the item imports comes with it, and so do the packages it needs (<code>clsx</code>,{" "}
              <code>tailwind-merge</code>, <code>class-variance-authority</code>, <code>lucide-react</code>), so there is no separate install step. The files go
              where your <code>aliases</code> say.
            </p>
            <ShadcnCommand add={`@${REGISTRY_NAME}/components/dialog`} />
            <p className="prose-doc mt-3">
              Run it again with <code>--overwrite</code> to take a newer version, or add <code>--dry-run</code> first to see what would change. The{" "}
              <Link href="/guide#registries" className="text-signal underline underline-offset-4">
                Guide
              </Link>{" "}
              lists the six registries and what is in each.
            </p>
          </li>
          <li>
            <h3 className="h2 text-xl">5. Use one</h3>
            <p className="prose-doc mt-1 mb-3">
              The component files start with <code>"use client"</code>, so in Next.js you can use one straight from a page, which is a server component.
            </p>
            <FrameworkTabs
              react={
                <CodeBlock
                  file="src/App.tsx"
                  code={`import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog/dialog.components";

export function App() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Hello</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}`}
                />
              }
              next={
                <CodeBlock
                  file="src/app/page.tsx"
                  code={`import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog/dialog.components";

export default function Page() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Hello</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}`}
                />
              }
            />
          </li>
        </ol>
      </section>
    </div>
  );
}
