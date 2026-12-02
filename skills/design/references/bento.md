# Bento grids

A bento grid is one picture made of tiles, not five demos side by side. Most of its quality is decided before any tile is drawn: which tiles show UI at all, which one leads, and what sits next to what. A grid where every tile is a cropped window reads as generated however well each window is made. Framing inside a single tile follows `product-shots.md`; this file is about the set.

## The rules

1. **Not every tile is UI.** About a third to a half of the tiles show product UI; the rest are other kinds (the table below).
2. **One hero.** One tile is bigger (two columns or two rows) and carries the richest picture or the main idea. Equal tiles need a clear difference in content and weight.
3. **A UI tile shows one thing, not a window.** Crop to the single component the tile is about (the button, the status stepper, the picker) at real size or larger. Window chrome appears at most once in a grid, on the hero.
4. **Neighbours contrast.** Alternate kinds like a checkerboard, across and down: a picture next to a number, dense next to calm. Two window crops never sit side by side.
5. **Big type is a tile.** A stat tile is one real number at display size (48 to 72px), a short lead ("Up to"), a one-line label and at most one coloured glyph. A short statement in large type is a tile too. Real figures, never "10x" filler. The number sits close under its copy; a stat pinned to the bottom of a tall tile with a void above reads as missing content.
6. **Copy is short and outside the picture.** A title of one to four words, or one sentence, plus at most one supporting sentence. Either a run-in (a bold lead and a grey continuation at the same size) or a large title alone. Tile copy is page type, 17 to 24px, never the 12px of the UI inside the tile.
7. **One frame, varied contents.** Tiles share radius, gap, padding and where the copy sits (all top or all bottom). Pick one family: rounded tiles on a gap, or a ruled grid with fine lines and no gap. The gap equals the tiles' inner padding or a clear fraction of it.
8. **Use the tile edge on purpose.** A window or phone can enter from an edge and crop supporting content, with its action and result whole. A fragment without chrome can dissolve into the ground. A centred object, lone control or stat can be shown whole when its scale and space are deliberate. Never shrink a whole screen until its contents are unreadable.
9. **Say each thing once across the set.** No real string, avatar, colour mark or chrome repeats from tile to tile.
10. **Compose the grounds together.** A quiet grid shares one surface, with one photo, accent or inverted tile as punctuation. An expressive grid can use several grounds when their lightness, temperature and saturation make a rhythm.
11. **Motion has one place to lead.** In a supporting grid a tile does one small thing (a number ticks, a bar fills) once as the grid scrolls in, staggered in reading order at the project's stagger interval (30 to 80ms, per `review-animations`), or on hover for that tile alone. Several competing loops leave the eye nowhere to land.
12. **Each picture at its slot's real size.** Never scale the whole grid as one image: a 1000px grid in a 630px column draws 15px titles at 9.5px. Measure each tile's picture slot and compose for that width.
13. **Narrow, it recomposes.** Two columns only while each tile stays readable; a phone column usually stacks, hero first. Pick the breakpoint from the content. Important text stays at least 10px at a 320px width.
14. **A stat is one line.** The number and its unit never wrap apart (`white-space: nowrap`), or the unit moves into the lead line.

## Kinds of tile

| Kind | What it holds |
|---|---|
| **One component** | A single control or panel at real size or larger, cropped by the tile |
| **Hero UI** | The one tile with a real screen: window or phone, framed per `product-shots.md` |
| **Stat** | One big number, a lead, a label, maybe one coloured glyph |
| **Statement** | One sentence in large type, an icon in colour beside or above |
| **Object** | A product, a card, a chip, an isometric drawing |
| **Diagram** | An abstract picture of what the feature does: a grid, a heatmap, nodes and lines |
| **Collection** | Logos, app icons, file tiles: many small marks, bleeding off |
| **Photo** | A real, licensed photo with type over its quiet part. Never a scene drawn in SVG or CSS standing in for one; without a photo, pick another kind |

A grid of five usually wants one hero UI, one or two components, one stat or statement, and one object, diagram or collection.

## Layouts

| Layout | Shape | Use for |
|---|---|---|
| **Hero and strip** | A row of 2/3 + 1/3, then three equal tiles | The default for five or six features |
| **Staggered pair** | Two columns, tall and short tiles alternating, offset between columns | Four to six claims with photos |
| **Even grid** | 3 × 2 equal tiles | Only when every neighbour is a different kind |
| **Big square** | Four columns, a 2 × 2 hero, small tiles round it | Many products, one flagship |
| **Ruled** | One rounded container, 1px rules, no gaps, mixed spans | Technical or developer pages |

Every width is its own design. At each width, every picture lines up with its tile's copy: left edge on the copy's gutter, and a matching gutter on the right or a clear crop off the right or bottom.

## Plan before drawing

Write the tile list first:

| Tile | Span | Kind | The one thing | Words |
|---|---|---|---|---|
| Inbox | 2 × 1 | Hero UI | One conversation arriving, selected | "Shared inbox" + one sentence |
| SLAs | 1 × 1 | Stat | "14m" left, in the warning colour | "Never miss a reply." |
| Assign | 1 × 1 | Component | The assignee menu, one person checked | "Assignments" |
| Drafts | 1 × 2 | Component | The draft reply and its Send button | "Drafts that sound like you." |
| Integrations | 1 × 1 | Collection | App marks bleeding off the right | "Works with your tools." |

Then check the plan against rules 1, 2, 3, 4 and 9: how many tiles are UI, which is the hero, does any tile sit next to the same kind, does any real string appear twice. Inspect the drawn grid at its widest and narrowest width; a good tile can still be the wrong neighbour.
