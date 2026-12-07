import type { Brief } from '../schema'

// The questions the person answers with mocks. Each choice is an intent the
// agent builds from, never a finished design: "animated art from the brand"
// is answered by art made for this product, not by a preset.

export type Choice<T extends string = string> = { value: T; label: string; hint: string }

type Single<K extends 'header' | 'headerMenu' | 'headerScroll' | 'title' | 'showcase' | 'ground' | 'heroIntro' | 'sectionMotion' | 'theme' | 'energy'> = {
  key: K
  multi?: false
  choices: Choice<NonNullable<Brief[K]>>[]
}
type Multi = { key: 'after'; multi: true; choices: Choice<Brief['after'][number]>[] }

export type Question = (Single<'header'> | Single<'headerMenu'> | Single<'headerScroll'> | Single<'title'> | Single<'showcase'> | Single<'ground'> | Single<'heroIntro'> | Single<'sectionMotion'> | Single<'theme'> | Single<'energy'> | Multi) & {
  title: string
  why: string
  notes: string
}

export const QUESTIONS: Question[] = [
  {
    key: 'header',
    title: 'How should the header look?',
    why: 'It is on screen the whole visit, and it is where people look for pricing and sign-in.',
    notes: 'Which links it carries, its actions, and whether it stays on screen or changes as you scroll.',
    choices: [
      { value: 'minimal', label: 'Minimal', hint: 'The logo and one action.' },
      { value: 'center-links', label: 'Links centred', hint: 'Logo left, links in the middle, actions right.' },
      { value: 'left-links', label: 'Links beside the logo', hint: 'Logo and links left, actions right.' },
      { value: 'floating', label: 'Floating bar', hint: 'A rounded bar floating over the hero.' },
    ],
  },
  {
    key: 'headerMenu',
    title: 'What opens from the header’s links?',
    why: 'What happens when the pointer rests on a link. It combines with any scroll behaviour below.',
    notes: 'What the menus hold (products, docs, a live preview), or a site whose menu you like.',
    choices: [
      { value: 'links', label: 'Plain links', hint: 'Each link goes straight to its page.' },
      { value: 'dropdown', label: 'Dropdown', hint: 'A menu opens under the link.' },
      { value: 'morph', label: 'Morphing menu', hint: 'One panel that glides and resizes between links, its content crossfading.' },
    ],
  },
  {
    key: 'headerScroll',
    title: 'What does the header do as you scroll?',
    why: 'It decides whether the header is always within reach, and how much of the page it covers.',
    notes: 'When it should change, or a site whose header you like on scroll.',
    choices: [
      { value: 'static', label: 'Scrolls away', hint: 'It stays at the top of the page and leaves with it.' },
      { value: 'sticky', label: 'Stays, gains a ground', hint: 'Fixed on screen; a background appears once you scroll.' },
      { value: 'condense', label: 'Condenses', hint: 'The full bar turns into a smaller floating bar.' },
      { value: 'hide', label: 'Hides, then returns', hint: 'Out of the way going down, back going up.' },
    ],
  },
  {
    key: 'title',
    title: 'Where does the headline sit?',
    why: 'It sets how the eye travels from the words to the product.',
    notes: 'Anything about the headline: its tone, length, a phrase you want in it.',
    choices: [
      { value: 'centered', label: 'Centred, product below', hint: 'Short copy over a large product.' },
      { value: 'split', label: 'Left, product beside', hint: 'Copy and product side by side.' },
      { value: 'aside', label: 'Left, aside on the right', hint: 'Headline left, a supporting line or link right, the product full width below.' },
      { value: 'giant', label: 'Giant headline', hint: 'The words are the hero; the product follows.' },
      { value: 'overlay', label: 'Over the product', hint: 'The product fills the screen, the words sit on it.' },
    ],
  },
  {
    key: 'showcase',
    title: 'How does the product appear?',
    why: 'The product is the strongest proof on the page.',
    notes: 'Which screen, which moment, what it should show doing.',
    choices: [
      { value: 'story', label: 'Animated story', hint: 'A short loop of the product doing its main job.' },
      { value: 'screenshot', label: 'Framed screenshot', hint: 'A real capture, cropped like a product shot.' },
      { value: 'interactive', label: 'Clickable', hint: 'A small working version people can explore.' },
      { value: 'composition', label: 'Composition', hint: 'A window with a detail card beside it.' },
      { value: 'none', label: 'No product', hint: 'Words and art only.' },
    ],
  },
  {
    key: 'ground',
    title: 'What is behind the hero?',
    why: 'The ground gives the page its face before anything is read.',
    notes: 'What it should evoke, colours, things to avoid. For a gradient: its shape (a beam, a horizon, a glow, a mesh). For art: the idea behind it.',
    choices: [
      { value: 'solid', label: 'Solid colour', hint: 'Quiet; the product carries the page.' },
      { value: 'gradient', label: 'Gradient', hint: 'Colour that shifts across the ground, in the shape that fits.' },
      { value: 'art', label: 'Animated art', hint: 'Motion made from the brand, created for this page.' },
      { value: 'texture', label: 'Texture', hint: 'Grain, a pattern or a fine grid, still.' },
      { value: 'image', label: 'Image', hint: 'A photo or illustration you supply.' },
    ],
  },
  {
    key: 'heroIntro',
    title: 'How does the hero arrive?',
    why: 'It plays once, when the page opens: the first impression of how the product moves.',
    notes: 'What should arrive first, how strong it should feel, or a site whose opening you like.',
    choices: [
      { value: 'instant', label: 'Instant', hint: 'Everything is there when the page opens.' },
      { value: 'rise', label: 'Soft rise', hint: 'Headline, support, actions and product rise in, in a short sequence.' },
      { value: 'build', label: 'Product builds itself', hint: 'The words first, then the product assembles piece by piece.' },
      { value: 'words', label: 'Words reveal', hint: 'The headline reveals line by line, then the rest follows.' },
    ],
  },
  {
    key: 'after',
    multi: true,
    title: 'What follows the hero?',
    why: 'Pick in the order you want them; each section says one thing.',
    notes: 'What each section should say, which features to show in action, or a section that isn’t here.',
    choices: [
      { value: 'features', label: 'Product in action', hint: 'A section per feature, each with the product doing it, animated or clickable.' },
      { value: 'figures', label: 'Line figures', hint: 'Features drawn as isometric line art.' },
      { value: 'bento', label: 'Bento grid', hint: 'Features as a grid of tiles in different sizes: a big one with the product, smaller ones with a number, a phrase or a set of icons.' },
      { value: 'steps', label: 'Steps', hint: 'How it works, in a few words.' },
      { value: 'collection', label: 'Collection', hint: 'Many of one thing: agents, templates, integrations.' },
      { value: 'logos', label: 'Logos', hint: 'Customers or integrations, quiet.' },
      { value: 'statement', label: 'Statement', hint: 'One claim in large type.' },
      { value: 'pricing', label: 'Pricing', hint: 'The plans side by side, one recommended.' },
      { value: 'closing', label: 'Closing', hint: 'The last ask, echoing the hero.' },
    ],
  },
  {
    key: 'sectionMotion',
    title: 'How do the other sections move?',
    why: 'Some pages spend all their motion on the hero and keep the rest still; others keep moving as you read.',
    notes: 'Which sections should move and which should stay still, or a site whose scrolling you like.',
    choices: [
      { value: 'still', label: 'Still', hint: 'Motion stays in the hero; the rest is calm.' },
      { value: 'reveal', label: 'Reveal once', hint: 'Each section eases in as it enters the screen, once.' },
      { value: 'alive', label: 'Alive', hint: 'Each section has its own motion: product scenes, reacting figures.' },
      { value: 'scroll', label: 'Tied to scroll', hint: 'Motion follows the scroll position: the product turns, nears or builds as you scroll.' },
    ],
  },
  {
    key: 'theme',
    title: 'Which theme?',
    why: 'Every mock here is dark so the choices compare on one ground; the page itself can be dark, light or both.',
    notes: 'Which one people land on first, or where the switch should live.',
    choices: [
      { value: 'dark', label: 'Dark only', hint: 'One dark page for everyone.' },
      { value: 'light', label: 'Light only', hint: 'One light page for everyone.' },
      { value: 'both', label: 'Both', hint: 'Follows the system setting, with a switch to change it.' },
    ],
  },
  {
    key: 'energy',
    title: 'What energy should it have?',
    why: 'It decides type, contrast and how much things move.',
    notes: 'Brands or pages whose feeling you want, or want to avoid.',
    choices: [
      { value: 'calm', label: 'Calm and technical', hint: 'Restrained type, dark or neutral, slow motion.' },
      { value: 'expressive', label: 'Expressive', hint: 'Big colour, heavy type, confident motion.' },
      { value: 'editorial', label: 'Editorial', hint: 'Serif headlines, fine rules, generous space.' },
    ],
  },
]
