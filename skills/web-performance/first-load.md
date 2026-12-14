# First load

What to look at when the initial JavaScript is large or the LCP is late. Read the report from `perf.cjs` first: its script table lists every file with its raw, gzip and transferred size, and its LCP line names the element that paints last.

## Find the weight

1. **Read what the build already prints.** Next lists "First Load JS" per route. Vite, Astro and SvelteKit list each chunk with its gzip size. The entry chunk and the chunks every route shares are the ones to open.
2. **Match the report's script URLs to chunk names**, then read the imports of the entry file and of the root layout. What a root layout imports every route pays for.
3. **A treemap names the heaviest dependency faster than reading.** An analyzer is a new dependency, so ask before adding one.

## Causes and fixes

| What the report shows | Cause | Fix |
| --- | --- | --- |
| One large entry chunk on every route | The root layout or a shared provider imports heavy code statically | Move it to the route that uses it, or load it where it first renders |
| An icon library of hundreds of KB | `import * as Icons`, or a lookup by name over the whole set | Named imports of the icons used, or one component that imports only those |
| A chart, editor, map, markdown renderer or code highlighter in the initial chunk | Imported at the top of a file the first paint renders | Lazy-load it on interaction or when it scrolls into view |
| A dialog, drawer or command palette in the initial chunk | Its code ships although it renders closed | Lazy-load on first open and start the same load when its trigger is hovered or focused |
| A large module that few of its exports use | A barrel file (`export *`) that stops the bundler dropping the rest | Import from the file that defines it; set `"sideEffects": false` on the project's own packages when it is true |
| Every locale or a large JSON in the initial chunk | Imported statically | Load the active locale or the data on demand |
| Date or utility library with all its locales or methods | Whole package imported | Import the functions used, load locales on demand |
| Two copies of one dependency | Different version ranges in the lockfile | Dedupe, and say so in the report |
| Client JavaScript for static content | `'use client'` high in a tree, or an Astro island that is never interactive | Push the client boundary down to the interactive part; use `client:visible` or `client:idle` for islands |
| A third-party script before the page is usable | Synchronous tag for analytics, chat or a pixel | `defer` or `async`, or load it after the `load` event. Removing one is the person's decision |
| Old syntax and polyfills in the bundle | A browserslist target that is older than the audience | A decision for the person: report the bytes it would save |

## Lazy-load by what the visitor does

- **After an interaction:** `import()` when the control is clicked, hovered or focused. Hover and focus start the load early enough that the click rarely waits.
- **After a scroll:** load when the section is near the viewport.
- **Never for the first paint.** The LCP element and everything above the fold stay in the initial load. A lazy boundary there lowers the JavaScript number and delays the paint, and the table will show both.
- **Give each boundary a fallback the loaded component's size**, using the rule in `fix-layout-shift`'s skeleton section.

Prefetching reuses the same load. Use the router's own intent prefetch where it has one (`defaultPreload: "intent"` in TanStack Router, `prefetch="intent"` on a React Router link, `data-astro-prefetch="hover"` in Astro, the default `Link` prefetch in Next) and write the manual `import()` on hover only for components.

## When the LCP element is an image

- It carries its width and height, or an aspect ratio.
- It is not lazy-loaded, and it has `fetchpriority="high"`.
- It is served at the size it is shown, in a modern format, from the same origin or a preconnected one.

## Judge each change

Compare the row for the route and width the change touched.

- Initial gzip dropped and LCP stayed inside its range: keep it.
- Initial gzip dropped and LCP got later: the boundary is on the first-paint path. Move it or revert it.
- CLS rose: the fallback is the wrong size.
