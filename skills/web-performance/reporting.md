# Reporting

The report is read by the person and has three parts. Write it to `out/web-performance/report.md` in the scratch folder next to the perf reports, and give the person the same text.

## Part 1: what was cut

One row per cause, largest saving first.

| # | Where | What it weighed | Cause | Fix | Saved |
| --- | --- | --- | --- | --- | --- |
| 1 | every route | 118 KB gzip of initial JS | The icon set imported whole in the root layout | Named imports (`Icon.tsx:3`) | 96 KB gzip |
| 2 | every route | 337 KB of font | A full self-hosted file with every glyph | Subset into core and extended (`fonts.css:4`) | 285 KB |

Every row has a `file:line` for the fix.

Then the table `compare` wrote, per route and width: initial JS gzip, fonts, LCP (median and range), CLS and pixels changed. A pixel number other than zero needs a sentence.

## Part 2: what changed and why

One short paragraph per fix: what changed, why it removes the cause, and any trade-off, such as a chart that now loads when it scrolls into view.

## Part 3: left for you

Findings that are a decision, each with the bytes at stake: a dependency swap, a font weight or a script to drop, a browserslist target to raise. Also anything the run could not measure, such as routes behind a sign-in or a locale it did not load.

## Closing message

In this order:

1. **Where the evidence is:** the output folder and `compare.md`. Without a browser, one line saying nothing was measured and which numbers come from the build output.
2. **What was cut:** one line per fix with the bytes and the files changed.
3. **What is left for the person.**
4. **What is uncommitted:** the files changed and the checks that passed or could not run.
