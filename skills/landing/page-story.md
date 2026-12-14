# Page story

A landing is one story told in sections. Sections that each stand alone read as raw and lifeless next to a hero that has a product in it.

## One thread

Choose a thread before building any section: an object, a colour or a motif from the hero that comes back. The card the hero ends on opens into the thread in the next section. The accent beam behind the hero returns as the line that links the steps. Write the thread in one line at the top of `src/landing/index.tsx`.

## Every section shows the product doing something

Each section shows a specific surface of the product, in a specific state, with real data: a thread over a board, a list with a card half-dragged, a settings panel with the option the section talks about turned on. Use the surfaces the product has, in the fidelity [self-review.md](self-review.md) checks.

These do not count as a section: cards with a title and a sentence, a row of three big words, a grid of avatars or logos, text with a small icon. They support a section that has a surface and never replace it.

For features, plan a bento with `../design/references/bento.md`: a large tile carries the product doing the main thing, smaller tiles carry one real surface or one real number each.

## Each section hands over to the next

Write one line for each junction, as a comment above the sections in `src/landing/index.tsx`:

```
// Story: the hero ends on an approval card.
// hero -> features: the same card opens as a thread.
// features -> steps: the thread's three actions become the three steps.
// steps -> closing: the card from the hero comes back, approved.
```

Say the lines in the restated brief (step 5) so the person can change the story before it is built.

## Check

- Cover each section's words. The picture still shows the product doing one thing.
- Every junction line is true in the built page: the thread is visibly the same object, colour or motif.
- No two sections show the same moment, and none repeats the hero's scene.

**Done when** every section has a surface, a junction line and a place in the thread.
