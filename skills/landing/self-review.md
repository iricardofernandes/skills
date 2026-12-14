# Self-review

The agent checks the finished page against the brief and these rules before the person sees it. The person's time goes on direction, not on catching what a screenshot shows.

## Take the pictures

Screenshot the whole page at 1440px and at 390px, scrolling through it first so content that loads on scroll is there. For a page with both themes, take both. Look at every picture; a check that was not looked at did not happen.

## Checks

| Rule | How to check it | Passes when |
| --- | --- | --- |
| **The product is the real one** | Render the showcase and a capture of the real screen side by side, at the same size. Ask the person for a capture, or run the real app, when there is none | The two differ only in mock data. Layout, spacing, type, colour, icons and states match at a glance. Fix every difference and render again |
| **The ground is what was asked** | A still frame of the ground at both theme extremes, plus one at the end of any drift | `gradient` is a real gradient in the shape named (from the bottom, a beam, a horizon). It has no dots, grain or particles. `art` is the only ground that uses shaders. `groundRefs` set a gradient's colour or shape and never turn it into particles |
| **A rotating or cycling word works** | Watch two full cycles | It loops for as long as the page is open, pauses off screen, and shows one word under reduced motion. The slot has a fixed width, so the headline's height and its neighbours' positions stay the same through a whole cycle |
| **The words read as a person's** | Run the check in [copy.md](copy.md) on every line as rendered | Every line passes |
| **The hint is quiet** | Read each hint on the page | It is an icon or an affordance, or at most three words |
| **The logo is the product's** | Look at the header and the footer | It is the real logo, or a wordmark or silhouette mark made for the name. No character, mascot or avatar stands in |
| **Line figures earn their place** | Ask of each: what product fact does it explain, in one sentence? | There are none unless the person asked, at most two, and each sits beside a sentence that states its fact |
| **The page is one story** | Check against [page-story.md](page-story.md) | A thread, a real surface in every section and a true junction line between each pair |

## Fix and report

Fix what fails, take the pictures again and check again. Then tell the person in a few lines what you fixed and what you left, with the reason for anything left. Show them the page after that.

**Done when** every row passes or is listed as left with a reason, and the last pictures at 1440px and 390px were taken after the last fix.
