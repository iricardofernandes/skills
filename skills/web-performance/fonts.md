# Fonts

How to shrink the font files a page downloads without changing a pixel. The report from `perf.cjs` lists every font file with its size, and under "Used as" each family, weight and style with the code points the pages actually set in it and the font features they ask for.

## Check what already subsets

Look for how the project loads each font before changing a file.

| Setup | What it already does |
| --- | --- |
| `next/font` | Splits by `subsets` and preloads. Check the `subsets` list and drop the ones the app does not use |
| A Google Fonts URL | Serves one file per unicode range. `&text=` limits it to the characters named |
| `@fontsource/*` | One file per subset and weight. Import only the subsets and weights used |
| A self-hosted full file in `@font-face` | Ships every glyph the family has. This is where the big savings are |

The rest of this file is for the last row.

## Check the licence first

Subsetting modifies the font. An open licence (OFL) allows it, but a reserved font name can require renaming the family in the modified file. A commercial licence often forbids modifying the file at all. Read the font's licence, and if it forbids it, report the bytes and stop.

## Build the character set

For each family, weight and style:

1. Take the characters the report lists, from every route at both widths.
2. Add the characters in strings the routes do not reach: translation files, CMS content, error and empty states, dialogs.
3. Add a margin: printable ASCII (`U+20-7E`), digits, and the typographic punctuation the product uses (curly quotes, en and em dashes, ellipsis, the currency signs it shows).

The report reads the text on the page, plus input values and placeholders and select options. It does not read `::before` and `::after` content, text set in attributes, or text that loads later, so search the stylesheets for `content:` and add what they hold.

## Keep what the text asks for

- **Features.** The report lists the `font-feature-settings`, `font-variant-*`, `font-kerning` and variation settings in use. Keep each of those features in the subset, for example `tnum` behind `tabular-nums`, which `fix-layout-shift` uses to stop numbers changing width.
- **Axes.** A variable font keeps the weight range the project uses, for example `wght=400:700`. A static instance is enough where one weight is used.

## Subset and split

Use `fonttools` (`pyftsubset`) with `brotli` for woff2 output, and ask before installing either.

```bash
pyftsubset Font.woff2 --flavor=woff2 \
  --unicodes="U+0020-007E,U+2019" \
  --layout-features+="tnum" \
  --output-file=font-core.woff2
```

`--layout-features+=` adds to pyftsubset's default list (kerning, ligatures, contextual alternates, mark positioning and the rest). `--layout-features=` replaces that list, so a short list drops accents' positioning and the diff stops being zero. List only the features from the report that the default does not carry, and use `'*'` to keep every feature.

For a variable font, limit the axis first with `fonttools varLib.instancer`.

Split the family into two files:

- **core**: the characters from the set above. Preload it with `<link rel="preload" as="font" type="font/woff2" crossorigin>` when text above the fold uses it.
- **extended**: every other code point the original covers, or the Latin ranges at least. It is declared with the same family name and its own `unicode-range`, so a browser downloads it only when a page uses a character in that range.

Kerning and ligatures do not form between two characters that sit in different files. Keep the characters that pair up in the same file, and let the pixel diff catch the rest.

The two `unicode-range` lists never overlap, since for overlapping faces the last declared wins and the split stops being predictable. Write the core list from the code points in the report.

Leave `font-display` and the fallback font as they are.

## Prove it

Run the `before` and `after` reports and compare them. The criteria:

- Bytes per font file and per page went down, and the table shows both.
- The pixel diff is zero on every route at both widths. A non-zero diff is a missing glyph or a lost feature: open the diff image, find the changed text and add its characters or feature back.
- Text the routes do not reach is covered by the extended file, so a missing character falls back to it, not to a different font.
