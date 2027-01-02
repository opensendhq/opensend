# The design system

The look of the product is shown by a catalog, an app of its own that runs only on the computer of
whoever builds the product (The catalog, below). The shared components are
drawn there with the tokens, grouped by what they are for, with the file to import beside each,
and the All components page names the few that have no card yet. The dashboard, at the root of
the app on `app.`, is built from nothing but those components, and its screens read and write
through the API (`docs/dashboard.md`). Every page of the site, the docs, the blog, the dashboard
and the admin is in the system (How it is scoped).

The direction is a developer tool at night: black surfaces, one gray ramp, hairline borders, a
solid white accent in the dark and a solid black one in the light, and colour only where it
carries a state. It takes that direction from the email tools developers already use and copies
none of them.

Since 2026-11-28 it also has one flat colour for each feature, called a tone, and a pattern of
squares. Both are described under Tones and pixels. The greys still carry every surface, control,
table and line of text.

## How it is scoped

The system is a set of CSS custom properties that apply while the root element carries
`data-design-system` (`DESIGN_SYSTEM_ATTRIBUTE` in `packages/ui/constants/design-system.ts`).
Each root layout writes it on `<html>` (`DashboardRootDocument`, which `DashboardRootLayout` and
`SiteRootLayout` draw, and `AdminRootLayout`), so every page is inside the scope, and so are the menus, dialogs and toasts
that render in a portal on `body`. `useDesignSystemScope`
(`packages/ui/hooks/use-design-system-scope.ts`) sets the surface (Type, below), and the attribute
only where the root lacks it.

The tokens are in `packages/ui/styles/design-system.css`, which `globals.css` imports:

- `:root` and `.dark` hold the palette: the gray ramp (`--gray-1` to `--gray-12`), its
  transparent steps (`--gray-a2` to `--gray-a8`), the four status colours (`--success-*`,
  `--warning-*`, `--danger-*`, `--info-*`, each with `solid`, `text`, `surface` and `border`)
  and two elevations. They also hold defaults of the shape tokens, which the scope replaces.
- `:root[data-design-system]` holds what does not depend on the theme: the typeface, the radii and
  the hover timing.
- `:root[data-design-system]:not(.dark)` and `:root[data-design-system].dark` remap the roles every
  component already reads (`--background`, `--primary`, `--border`, `--accent-solid`, the sidebar
  and panel colours and the rest) for light and for dark.

The selectors carry the extra `:root` and `.dark` on purpose. `globals.css` sets a few of the same
names later in the file and inside an `@supports` block, and the scope has to win over all of them.

Each app's style entry (`apps/web/app/app.css`, `apps/dashboard/app/app.css`,
`apps/admin/app/app.css`, `apps/design-system/app/app.css`) imports `globals.css` and names with `@source` the files of
`packages/app` that Tailwind reads. Tailwind does not see a class written in a file of
`packages/app` outside those lines.

## The typeface

The sans is Geist. On 2026-11-27 the owner asked for the dashboard and the catalog to match the
homepage, font included, so `--typeface-sans` in `:root[data-design-system]` names Geist directly.

The font file is loaded from the root (`packages/ui/styles/design-system-fonts.css`, linked
through `DASHBOARD_ROOT_LINKS`), so every page has it: the site, the docs, the dashboard and the
catalog. To change the typeface: install its package, replace the `@import` there and the family
in `--typeface-sans`, and set `--type-tracking` and `--type-word-gap` for it.

Since 2026-12-23 the site preloads that file (`SITE_ROOT_LINKS`,
`packages/app/constants/site-root-links.ts`), because a browser asks for a font only after it has
read the style sheet. Until it is there the text is drawn in `Geist Fallback`, the second name in
`--typeface-sans`: Arial, stretched to the width of Geist and given its line height by two
`@font-face` rules in `design-system-fonts.css`, one for weights under 450 and one for the rest. So
no line breaks at another word when the font arrives. A new typeface needs both rules measured
again: `size-adjust` is the width of a line of text in the new font over its width in Arial.

Every font is a file of our own, as every picture is (Pictures, below). The owner asked for it on
2026-12-12: no Google Fonts and no other font service anywhere, the mail included, because such a
service learns the network address of everyone who opens the page or the mail. Each typeface is
an npm package (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono` and
`@fontsource/dm-mono`, imported in `fonts.css` and `design-system-fonts.css`), and the build
bundles its files and serves them from the site's own `/assets/`. The product's own mail links
copies of Geist and Geist Mono under `/brand/`, taken from the same packages by
`bun run brand:assets` (`docs/dashboard.md`, The product's own mail). The site, the dashboard and
the admin load no font from another address, and neither do the analytics scripts (checked on
2026-12-12). Two gates hold it, for fonts and pictures alike: `house/files-are-our-own` refuses
the address of a font service, or of another company's pictures, in code
(`OUTSIDE_FILE_SERVICES` in `lint/constants.mjs`), and `test/files-our-own.test.ts` in
`apps/api` fails while a tracked style sheet or page loads a font or a picture from an address,
while a letter loads anything but the app's own `/brand/` files, or while a starter names a
picture at an address. The privacy page says the same (`site.privacy.cookiesFiles`). A
workspace's own fonts follow the rule too: the editor offers the fonts we host (committed in
`apps/web/public/fonts/` with their licences, served at `/fonts/<file>`), uploads a font file, or
copies one from its address, and loads only our files (The email editor).

## Type

Small text was hard to read for three reasons, and each has a rule now.

- Size. Anything a person reads or clicks is 14px (`text-sm`): rows, buttons, fields, tabs, menus,
  the navigation. Supporting text is `text-support` on a 20px line (`text-support leading-5`),
  labels and captions are `text-xs` or `text-caption`, and only small marks, such as a stamp, a
  chip or the axis of a chart, are smaller than 11px. A page title is 26 on 32, in medium weight
  like the headings of the site.
- The two small steps depend on the surface. On the site and the docs they are 13px and 12px. In
  the app (the dashboard, the sign-in page, the admin and this catalog) they are one step larger,
  14px and 13px, because there the whole page is small type. The owner asked for it on 2026-11-27:
  the same typeface read less clearly in the dashboard than on the homepage, whose reading text is
  17px. The surface is `data-surface` on the root, set by
  `useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)`, which reaches dialogs, menus and toasts too
  because they are drawn under the same root. The sizes are four variables under
  `:root[data-design-system][data-surface='app']` in `design-system.css` (`--text-xs`, its line
  height, `--text-caption` and `--text-support`), and their site values are in the `@theme` block
  of `globals.css`. Write `text-support` and `text-caption` in anything the app can draw, never
  `text-[13px]` or `text-[12px]`, which stay the same size everywhere. `cn` knows both names as
  sizes, so one still replaces another.
- Spacing. The root of the scope sets `letter-spacing` and `word-spacing` from `--type-tracking`
  and `--type-word-gap`. Both are zero for Geist, which is drawn for screens. A typeface that is
  drawn tighter would set them there. Titles tighten instead (`tracking-[-0.03em]`). Mono text
  resets both.
- Case. Labels are sentence case, never small capitals: the head of a `DataTable` is `text-xs`
  medium and a field label `text-sm` medium. Small capitals at 11px were the hardest text on a
  page. The one exception is a stamp: the label strip of a `StripCard`, the small label of a
  `Sticker`, a group name in the sidebar (`SHELL_NAV_LABEL_CLASS`), a column head in the site's
  footer and the "Works on" label are uppercase with wide tracking (`STRIP_LABEL_CLASS`). Nothing
  a person has to read to use a screen is set that way, and the words stay sentence case in the
  source: the class does the capitals.

Line height follows the size (a paragraph never inherits the 24px line of the body), secondary text
keeps at least 7 to 1 against its ground in both themes (`--gray-11`, darkened in the light theme
on 2026-11-27 from 5.8 to 1), and figures in tables are tabular. The
scale and the rules are drawn on the Typography page.

## Colour

Black, white and grey carry the product: every surface, control, table and line of text. The
accent of a control is the foreground itself (a black main button in the light, a white one in the
dark), and the focus ring is grey. Three kinds of colour sit on top of that, and each says one
thing:

- A status keeps its own colour: a status badge, a status dot, a chart series, the usage meter
  near its limit, a destructive action.
- A feature has one flat colour, its tone (Tones and pixels, below). It marks what belongs to that
  feature and nothing else.
- A mark that names somebody else's language or tool keeps the colour its owner gave it, when it
  has one: the tab of a code sample shows TypeScript in its blue (`LanguageMark`). The path and
  the colour come from `simple-icons` through `brandOf` in `packages/ui/lib/brand.ts`, and a
  hex is typed only where it replaces the set's colour (`BRAND_FLY_PURPLE`,
  `BRAND_BETTER_AUTH_BLACK`). A mark whose colour is too dark to read on the dark ground (cURL,
  MCP) is drawn in the text colour there (`BRAND_DIM_BELOW`). The owner asked for the official
  colours on 2026-11-29. This is for marks only: never colour a label, a tab or a card with it.
  The marks are in a file for each place that draws them (The logo, below).
  Since 2026-12-05 they include the marks of the agents the icon set has, under the ids
  the site map gives them (`claude`, `claude-code`, `github-copilot`, `gemini-cli`, `v0`,
  `replit`), for the homepage's agent prompt and its MCP band. A link whose mark has another id
  names it in `mark`: Grok Build's page is still `cursor`, and its mark is `grok-build`, drawn
  from Grok's own file since 2026-12-17 (`BRAND_GROK`). The set has no mark for
  Codex, Bolt or Lovable. Since 2026-12-17 those three are in the table too, from each
  company's own file (The logo, below): never draw one from memory. On a colour band a mark
  takes the band's ink (`mono`). Where an icon stands for one product or one language, it is
  that product's mark in the one colour of the icons around it (`BRAND_ICONS`, The logo,
  below).

Two surfaces carry everything, and they are different colours in the light theme:

| Role | Class | Light | Dark |
| --- | --- | --- | --- |
| The ground of a page, a sidebar, a shell | `bg-background` | off white, `#fafafa` | black |
| A card: a table, a settings card, a field, a tile, a code block | `bg-card` | white | `#0a0a0b` |

So a card-like surface paints with `bg-card`, never with `bg-background`, or it disappears into the
page. A smaller surface inside a card (a row in a list card, an icon tile) may take
`bg-background` to stand off it. This is the homepage's material, and the dashboard was moved to
it on 2026-11-27.

There is no gradient, no glow and no blurred layer anywhere in the product. The owner sent those
back as machine-made (`docs/dashboard.md`, The look of the site). Dots, ticks and grid lines are
drawn with a CSS gradient function because that is how CSS repeats a mark, and each is a flat mark
with a hard edge, never a fade (`DOT_GROUND_CLASS`, `TICK_GROUND_CLASS` and `BAND_GRID_CLASS` in
`packages/ui/constants/tones.ts`). Use those three for a ground. A few parts draw a mark of
their own, such as the changelog's pulse columns, the usage rail and the skeleton.

## Tones and pixels

On 2026-11-28 the owner sent the site of chatwoot.com and asked for its ideas to be worked into
this look, on every surface. He chose all four he was offered (pixel patterns, tags and stickers,
numbered steps with strip cards, colour bands), a colour for each feature in place of the one
blue the site had, and a homepage rebuilt from those pieces. The pieces live in `packages/ui`, so
the site, the docs, the sign-in page, the dashboard and the catalog draw the same ones. The
catalog shows them on the Tones and pixels page.

### A tone

A tone is one hue with ten roles. `FEATURE_TONES` (`packages/ui/constants/tones.ts`) names
eight: neutral, blue, violet, green and amber for the features, and three that are the colour of
another service (The colour of a service, below). An element takes a tone through `data-tone`, which
every piece below sets from its `tone` prop, and everything inside it reads the same one. So one
attribute on a section colours its tag, its stage and its steps.

| Role | Classes | Used for |
| --- | --- | --- |
| Solid | `bg-tone`, `text-tone` | An icon tile, the line of an open step, the squares of a pattern |
| On | `text-tone-on` | The icon on a solid tile |
| Ink | `text-tone-ink` | Text in the hue on the page ground: the number of an open step |
| Soft | `bg-tone-soft` | The ground of a stage |
| Line | `border-tone-line`, `text-tone-line` | The dithered edge of a stage |
| Edge | `border-tone-edge`, `bg-tone-edge` | The border and the hard shadow of a tag and a sticker |
| Band and band ink | `bg-tone-band`, `text-tone-band-ink` | A band and the text on it |
| Field | `text-tone-field` | The squares of a hero's field |
| Deep | `--tone-deep` | The strongest squares of that field: darker than the field in the light theme and lighter in the dark. The painter reads it by name (`PIXEL_DEEP_PROPERTY`), so it has no class |

The values are in `design-system.css`, once for the light theme and once for the dark, and the
utilities come from `@theme inline` in `globals.css`. With no `data-tone` above it an element
reads the neutral tone, which is the greys, so a piece used with no tone is black, white and grey.

| Tone | Feature | On the site |
| --- | --- | --- |
| Blue | Sending, and the emails themselves | The hero, Send, the closing band, the Metrics tab of the console tour |
| Amber | Templates | Templates, the Editor tab of the console tour |
| Green | Broadcasts and the people they go to | The Broadcasts tab of the console tour |
| Violet | Agents and automations | AI, MCP, and the Automations and Assistant tabs of the console tour |
| Neutral | Everything else | Developers, Hosting, pricing, questions (each group of questions takes its own tone) |

The site's table is `HOMEPAGE_SECTION_MARKS` (`packages/app/constants/homepage.ts`). Which
feature has which hue was picked by the agent that built it, so it is the owner's to change. The
dashboard has no table: it shows no tone.

**The colour of a service.** On 2027-01-01 the owner asked for the pages about a way a server of
one's own sends to carry the colour of that service ("cloudflare orange color on cloudflare pages
and similar"). So three tones are not a feature's: `cloudflare` (Cloudflare's orange, `#f38020`,
the colour of its mark), `amazon-ses` (Amazon's orange, `#ff6200`, with its dark blue as the text
on it) and `platform` (the red of the platform's mark, `#f54337` in the field and a darker red
where white text stands on it). OpenEmail's pages take violet, which its mark has, and the
engine's take blue, which is ours. A way names its tone in `SITE_SENDING_WAYS`, its page and its
setup page read it through `siteSendingToneOf`, and so do their share pictures
(`docs/dashboard.md`, A page for each way). These three stand on those pages and nowhere else: no
feature takes one, they are not among the colours a share card gets by its place
(`SHARE_CARD_TONES`), and the dashboard shows none. They follow every rule below, so a button on
Cloudflare's page is still black or white. Each role was checked for contrast in both themes
before it was set: the text on a solid tile is dark on the two oranges and white on the red, and
every pair that carries text is over 4.5 to 1.

- A tone is flat. It is never a gradient, a glow or a wash.
- A tone is not a status. Green here does not mean it worked and amber does not mean a warning,
  which is why a tone fills a tile, a pattern, a line or a band and never a badge.
- Buttons stay black and white. A tone never colours a button, a field, a table or a link in
  running text.
- The dashboard is quiet: it shows no tone anywhere. The owner took the icon tile out of the page
  headers on 2026-11-29, and the same day asked for the tile of every empty state to be grey
  ("all the empty states should be bg gray when the icon shows ... lets simplify it"). Do not
  bring a tone into the dashboard without asking the owner.

### The pieces

| Piece | File in `packages/ui/components` | What it is |
| --- | --- | --- |
| `PixelField` | `pixel-field.tsx` | A canvas of squares in the text colour of its element. `pattern` is one of `PIXEL_PATTERNS` (`constants/pixel.ts`): `HERO` is dense on the right, open in the middle and starts again at the left edge of a wide window (The ground of a hero, below), `CLOUD` is clouds all over, `STRIP` is an even row of light squares, `SCATTER` is a few. Five more are dithered, each square on or off: `FRAME`, `EDGE_LEFT`, `EDGE_RIGHT`, `RISE` and `FALL`. `PROGRESS` fills from the left as far as `share` says, a motion value from 0 to 1, and is for `PixelProgress` alone. `cell` and `gap` are pixels, each pattern has its own when they are left out, and `seed` changes the draw. It moves while it is on screen and animations are on, unless it is given `alive={false}` |
| `PixelGround` | `pixel-ground.tsx` | The `HERO` field as wide as the window, behind what a hero holds. The site's `HomepageHeroSection` is one with its section |
| `PixelStrip` | `pixel-strip.tsx` | One thin row of grey squares, the rule between two parts of a page. With `wide` it is two rows and runs across the whole window, past the rails: the site's `HomepageDivider` is that. A docs page has a plain `Separator` under its head instead: the owner took the pixels out of that line on 2026-11-29 and put them at the foot of the docs sidebar, as a band of `RISE` |
| `PixelProgress` | `pixel-progress.tsx` | A thin bar of squares that says how far something is, as wide as the window. It takes `share`. The site has it under the header of a page to read (How far a page is read, below) |
| `PixelTally` | `pixel-tally.tsx` | A chart made of squares that can be counted, for a text (Charts, below). `PixelTallySquares` (`pixel-tally-squares.tsx`) is one row of its squares |
| `PixelCorner` | `pixel-corner.tsx` | The small cluster in the corner of a stage. Its squares rest while it is off the screen (`content-visibility`) |
| `ToneTag` | `tone-tag.tsx` | The name of a section: an icon tile and a word in an arrow shape with a hard edge under it. Sizes `SM` and `MD`, and `AUTO` for a tag that is too long for a phone: `SM` there and `MD` from 640 pixels up. `tilted` is for a tag that sits on the edge of a band. A page about one product takes that product's mark in its own colours, on a grey tile: `mark` takes the drawn mark, such as a `LanguageMark`, and `plain` puts an `icon` that has colours of its own on the same tile (an item of `Breadcrumbs` takes `plain` too, as the blog's tags on Amazon SES and Cloudflare do). The tag draws no mark by a name, because it stands on every page and would bring the logos of all of them. A tag that is a link takes `TONE_TAG_LINK_CLASS` on the link around it, for its focus ring and its answer to the pointer, as the hero's tag does |
| `Sticker` | `sticker.tsx` | A tilted badge with a hard shadow: an icon tile, a small label and a value. `size` `LG` is for the main one of two, as the MCP sticker in the homepage's hero |
| `ToneTile` | `tone-tile.tsx` | An icon on the solid tone, used on the site and in the docs. With `lively` it answers the cell around it (`TONE_TILE_GROUP_CLASS` on that cell): the tile lifts on a hard shadow in the tone's edge colour and its icon wiggles once |
| `FigureStage` | `figure-stage.tsx` | The frame of a figure: the soft tone, a dithered edge, corner clusters and a plate in the page ground that holds one or two real components |
| `StepList` | `step-list.tsx` | Numbered steps of which one is open. The open one shows its sentence, and while `playing` a line fills along its foot for `duration` milliseconds. The screen owns which step is open and changes its figure. Every step has an icon, like every tab. A long title goes on to a second line and is never cut. `size` `compact` is the smaller one a walkthrough in the docs uses. Below 1024 pixels, where it stands over its figure, it never gets shorter than it has been (`useTallest`), so the figure stays where it is while the sentences change |
| `FigureTabs` | `figure-tabs.tsx` | A row of large tabs with icon tiles over a figure. It takes the items of `SegmentedToggle`. On a phone only the chosen tab shows its name, and in a row of more than four tabs (`FIGURE_TABS_ROOMY`) that holds up to 1024 pixels. From there on such a row shares its width evenly, and a tab whose name needs more takes more, so that no name is cut. `rail` puts the tabs under each other, each a row with its tile and its whole name and the tone's line at its start, beside the part they change, and in two columns on a phone, for a choice that one row does not hold, as the ways to self-host in the homepage's panel are. A disabled tab is a quiet cell that cannot be chosen, for what is marked Soon |
| `FigureLinks` | `figure-links.tsx` | The same hairline cells, tiles and sliding line, made of links, for tabs that are pages of their own (the changelog's tracks). Each item may carry a `meta` line, a version or a day, and `keepLabels` shows every name on a phone. `wrapped` lays the cells out in rows of four, two on a phone, for a strip with more names than one row holds whole, as the changelog's eight tracks are, and fills a row that is not full with empty cells. There the `meta` stands under the name up to 1024 pixels, so that neither is cut. The cell, tile and line classes are constants in `constants/tones.ts` that both read |
| `StripCard` | `strip-card.tsx` | A card with a label strip and a mark in a cell at its end, an optional well on dots for a small figure, a title, text and a row of ticks. Its label and its title wrap, and a long address in the title breaks inside the card |
| `ToneBand` | `tone-band.tsx` | A band across the page in the band colour of its tone, with a faint grid. On a window wider than the rails its colour runs on to both edges and crumbles into squares there. Text inside inherits the band's ink. A card inside sets `text-foreground` for itself |

`StepList` and `FigureTabs` are toggle groups, so the arrow keys move through them and a screen
reader hears one choice among several. Both change a figure and neither has panels of its own.

**A figure that turns by itself keeps its height.** The steps of `SiteSteps` change every few seconds
while they are in view, and until 2026-12-23 each brought a figure of its own height, so the page
below jumped at every turn, by up to 1,600 pixels on `/agents`. On a phone the list of
`/features/suppressions` could even shake: the change moved the figure out of view, which set it
back, which moved it into view again. A search engine counts such jumps against a page. What holds a
stage still, and what a new one needs:

- Code in a step scrolls inside its card (`SITE_STEPS_FIGURE_CLASS`): it shows 13.5rem of it on a
  phone and 18.5rem from 640 pixels. A page that sets a cap of its own keeps it.
- The stage never gets shorter than it has been (`useTallest`, `packages/ui/hooks`). It is measured
  again when its width changes.
- A list whose tallest step is not the first names it (`tallest`). A hidden copy of that figure
  stands in the stage while another one is open, so the room is there from the start. Where the
  tallest figure is one on a phone and another on a wider screen, `tallest` names both, as the
  pages of the ways to send do: the received mail is the tallest from 640 pixels and the
  broadcast below that.
- Figures stand at the top of the stage and not in its middle, because a part that two steps share
  would move with the height of the rest. When two steps share a part that has something above it in
  one of them only, as the chart of `/features/metrics` has its tiles, that step takes a `key`.
- A figure that grows while it plays reserves its last height: the assistant's run, the email the
  assistant builds and the attempts of a webhook.
- A part that appears while a figure plays has its place from the start and is only hidden, as the
  badge "Unpublished changes" in the sample template: on a phone it came in on a line of its own and
  pushed everything below it down.

`lib/pixel-field.ts` is the painter. A square gets a number from a hash of its column, its row and
the seed, so a field is the same on every visit. `lib/pixel-amount.ts` says how full each square
of a pattern is, and the pattern's look (`PIXEL_LOOKS`) says how that is drawn. A mosaic pattern
turns an amount into one of seven strengths of the one colour (`PIXEL_ALPHAS`), a dithered
pattern switches a square on against a four by four Bayer matrix, and a stepped one, the hero's,
does both: seven strengths, with the matrix deciding between two neighbours, so a cloud has steps
like the lines of a map and no noise. The field paints again when its box changes size, when the
theme changes and when a `data-tone` anywhere on the page changes, which is how the frame of a
stage follows a section whose tone turns with its tabs (the console tour of the homepage).
Without scripts it draws nothing, and only decoration is lost.

- A pattern never carries meaning and never sits under running text at full strength. Squares mean
  something in two places only, and neither is a pattern to look at: the bar of `PixelProgress`,
  which says what the scrollbar says, and the squares of `PixelTally`, which are counted and have
  their value written beside them.
- One large field on a page (a hero or a panel), a `STRIP` between parts of a page, and a
  `FRAME` only through `FigureStage`. `alive` is for a large field only.
- A figure in a stage is a real component of the product, never a drawing of one.
- Do not write a second tag, sticker or card for another screen: add a size or a prop.

**The ground of a hero.** On 2026-12-22 the owner set the hero beside chatwoot.com's and found
its pixels weaker: they were to be as wide as the window and not held between the rails, with the
content where it was, and right at every size. So a public page's hero is a `HomepageHeroSection`
(the homepage, the site pages, the first page of the blog and of the template gallery, the
not-found and error pages), and the closing band and the first card of the docs carry the same
field.

- The ground is as wide as the window at every width (`PIXEL_WINDOW_CLASS`), and what sits on it
  keeps its column. Its section isolates, so the ground stays under the text, and clips only the
  top and the bottom (`HOMEPAGE_HERO_SECTION_CLASS`), while the frame clips the sides. Never give
  such a section `overflow-hidden`: it cuts the ground back to the rails.
- The pattern is measured from the content and not from the window. `lib/pixel-hero.ts` counts
  from the 1200 pixel column (`PIXEL_HERO_COLUMN`), so on every screen it is thin under the
  text, grows dense over the last third of the column and on to the edge of the window, and
  starts again in the left margin when there is one (`PIXEL_HERO_WIDE`). Under 1024 pixels it
  turns by degrees into the form of a phone, which it has from 640 down: dense at the top right
  and calm from 260 pixels under the header on, where the text runs the full width
  (`PIXEL_HERO_NARROW`).
- A square is 8 pixels, 10 from a window of 1024 and 12 from 1920 (`PIXEL_HERO_CELLS`), with one
  pixel between two.
- It thins out over its last 170 pixels, or the last third of a low box, so no straight line cuts
  it off at the foot.
- It is made of clouds of two sizes, both bent by a third, and its edge towards the text swings
  like a coast. Its strongest squares take the deep colour of the tone.

**How far a page is read.** On 2026-12-22 the owner asked for a line under the header that fills as
a page is read, from a picture of chatwoot.com's, in our own squares, on the blog and on the legal
pages. It is `SiteProgress` (`packages/app/components/site/site-progress.tsx`), which a post and
`SiteLegal` draw as the first thing in their frame, with a `ref` to the element that holds the text.

- The bar is two rows of squares of 4 pixels, right under the header and as wide as the window. The
  squares take the text colour on every page, because the bar is a control's twin and not a feature.
- Its front crumbles over 120 pixels, or over 16% of a window too narrow for that
  (`PIXEL_PROGRESS_REACH`, `PIXEL_PROGRESS_REACH_SHARE`). At 0 no square is drawn, and at 1 the whole
  row is full. The lower row is fainter than the upper one.
- Under the squares lies the ground of the page, as wide as the bar is full
  (`PIXEL_PROGRESS_GROUND_CLASS`), so the text that passes behind it never shows between two squares.
- `useReadShare` (`hooks/use-read-share.ts`) measures the page: the bar is empty at its top and full
  when the end of the text reaches the foot of the window, whatever comes after the text. Text that
  ends inside the first screen makes it full at the first scroll.
- It moves with the page and with nothing else, so it draws the same with animations off. A field
  given a `share` paints only the columns between the front it had and the one it has.
- It is `aria-hidden` and takes no pointer. It lies under the menus of the header, and it is not in
  the page's Markdown twin.

**Cells in colour.** On 2026-12-05 the owner asked for the feature cells to be coloured "like we
did some sections" and for their icons to move on hover. A cell that stands for a feature takes
that feature's family (`SITE_FEATURES_TONES` in `packages/app/constants/site-features.ts`: blue
for sending and the API, green for audiences and what is sent to them, violet for agents and
automations, amber for templates and for keys) as `data-tone`, and draws three shared things:
a `ToneTile` with `lively`, a `PixelCorner` with `TONE_CELL_CORNER_CLASS` that shows in the top
corner under the pointer, and the group class on the cell. The homepage's Features grid, the
pricing page's "In every plan", the cards of `/features` and the six cells on the first page of
the docs are built this way, and the fact lists use the lively tile in their section's tone.
The page of a feature has the same tone as its cell, so five pages that were grey took their
family's colour that day (domains, SMTP and logs blue, suppressions green, API keys amber). The
movement is a transition on the shared hover and one keyframe (`tile-wiggle`), both off when
animations are off.

## Tables on a public page

A table on the site, in the docs or in a blog post is `ResponsiveTable`, and it has one look,
made on 2026-12-05 after the owner said the old one (a rounded card with a grey head) "doesn't
match our theme". The classes are in `constants/tones.ts`, so a table written by hand takes
the same ones (`SiteMethodsView` does).

- The head is a row of stamps (`STRIP_LABEL_CLASS`) on the dot ground, and hairlines run both
  ways, so it reads as cells like the plan cards and the footer.
- Inside a column of text it is framed like a `StripCard` or a code card (`TABLE_FRAME_CLASS`).
  As a whole part of a page it is `flush`: no frame, from rail to rail, with its first and last
  cells on the page's inset. The pricing and security pages use that.
- Below `md` a table becomes a list of rows whose labels are small stamps, unless `stacked` is
  off, which keeps it a table for a short one. With five columns or more (`TABLE_SCROLL_COLUMNS`)
  such a table is never narrower than 356px (`TABLE_SCROLL_WIDTH_CLASS`): on a smaller screen it
  scrolls inside its frame, so give the grid cell that holds it `min-w-0`.
- A table of short values that is read across its rows, such as numbers by year or a grid of yes and
  no, is `wide`: a table at every width, in one line per row, that scrolls inside its frame
  (`ScrollFade`, which fades the edge there is more behind) while its first column stays. As cards,
  one such table of a blog post was thousands of pixels long on a phone. The area takes the keyboard's
  focus and carries the table's label, so the arrow keys scroll it. In a post or a guide it is
  `docsWideTable`.
- A table or a chart of squares in the docs or in a post that names services which send email shows
  the mark of each before its name, in the head and in the first column (`DocsTable`, since
  2027-01-01). `docsServiceOf` (`packages/app/lib/docs-service.ts`) finds it by the name alone: our own
  mark, the mark of a way in `SITE_SENDING_WAYS`, or a line of `DOCS_SERVICE_BRANDS` for the others.
  So a post needs nothing for it. A service with no mark there keeps the room of one, so the names
  stay in one line. Only the first cell's whole text counts, so a sentence that names a service gets
  none.
- A row has no hover unless the whole row is a link. The owner asked on 2026-12-05 why a table
  with no action answered the pointer: a fill that follows the pointer promises a click. So
  `TABLE_ROW_CLASS` is still, and a row that leads somewhere adds `TABLE_ROW_LINKED_CLASS` and
  stretches its link over the row (`DATA_TABLE_ROW_LINK_CLASS`), with the cells that hold links
  of their own raised above it (`TABLE_RAISED_CELL_CLASS`). `SiteMethodsView` is the one such
  table: a row opens the method's page in the docs. `DataTable` already did the same: its rows
  take the hover only with `rowHref` or `onRowClick`.
- `DataTable`, the product's own table, has a plain head: its labels in sentence case, `text-xs`
  medium in the muted grey, and one hairline under the row, with no dots and no fill
  (`DATA_TABLE_HEAD_ROW_CLASS`). On 2026-12-05 it had been given the stamped head on the dot
  ground, and on 2026-12-06 the owner said of it "we dont like this dotted table header, let's
  make sure we have different here and more simple". It keeps its soft frame and has no upright
  hairlines, because its rows are picked and pointed at. Its `gridded` prop adds the hairlines,
  the frame and the stamped head of a public table, for a table of content: the scopes matrix of
  the security page is the one use. An empty or failed table shows its slot under that one
  hairline, never a second one.

## A form on a public page

The contact form (`SiteContactForm`, `docs/dashboard.md`, The contact form) is the one form the
public site has, built on 2026-12-05, and it sets the look of the next one:

- The plate is the hard edge (`EDGE_SURFACE_CLASS`), with a stamp on the dot ground for a head,
  the same head a table has.
- A choice among a few is `ChoiceChips` (`packages/ui/components/choice-chips.tsx`): a radio
  group drawn as chips with an icon each, the chosen one filled black or white like a button.
  Nothing opens over the page, which a `Select` would. It takes `options`, `value`,
  `onValueChange` and a label, and the arrow keys move the choice.
- When each choice is a page of its own, the same chips are links: `ChoiceLinks`
  (`choice-links.tsx`), a `nav` with an optional `title` as its stamp, where the page shown is
  filled and does nothing. It takes `items`, `value` and `rel`. The topics and the tags of the blog and
  the kinds of the template gallery are drawn with it, so a crawler can follow what looks like a
  filter.
- A field is `Field` with its `error`, and the line for a problem is always there, so a problem
  moves nothing. The send button holds its key, as on the sign-in page.
- The plate keeps one size in every state. What takes the form's place (sent) lies over it, and
  what switches it off (not connected) is said in the two lines the note stands in.
- A public page is made at build time with no address, so a value that comes from the address
  (the topic in `?topic=`) is read only once the browser has taken over: `useHydrated`
  (`packages/ui/hooks/use-hydrated.ts`) is false in the build and in the first paint, and true
  after it. Use it and never set state from the address in an effect.

A questions list (`FaqList`) keeps a closed answer in the page and opens it by a grid row. The
answer's pull towards its question is a negative margin on the panel, with the same amount as
padding under the row: a negative margin inside the clipped wrapper cut the first line off,
which the owner saw on 2026-12-05.

## The product's own mail

The sign-in code and the invitation are drawn in the platform's look since 2026-12-05
(`docs/dashboard.md`, The product's own mail). The Brand page of the catalog shows both in the
light and in the dark theme. What makes a mail read as the platform's: a band of grey dots that a
blue wave crosses above the card, the hard-edged card, the site's wordmark over a hairline, a
stamp in small capitals over the title, Geist with the code in Geist Mono, a black button that
turns white in the dark, and grey notes. The band and the wordmark are pictures, each in a light
and a dark version, because a mail app draws neither SVG nor a canvas. A mail has no tone and no
other picture: what a mail app cannot draw is left out.

## Tokens a component reads

Colours are roles and shape is tokens: buttons, inputs and selects read a radius token.

| Utility | Token | Value |
| --- | --- | --- |
| `rounded-control` | `--control-radius` | 8px |
| `rounded-control-inset` | `--control-inset-radius` | 6px |
| `rounded-area` | `--area-radius` | 8px |
| `rounded-surface` | `--surface-radius` | 12px |
| `bg-(--switch-thumb)` | `--switch-thumb`, `--switch-thumb-on` | follows the track |

The utilities come from `@theme inline` in `globals.css`, next to `gray-1` to `gray-12`, the status
colours (`bg-success-surface`, `text-danger-text`, `border-info-border`) and `shadow-raised` and
`shadow-overlay`. `cn` knows the new radius and shadow names (`packages/ui/lib/utils.ts`), so a
class passed from a call site still replaces the one in the component.

A control that takes the control radius uses `rounded-control`, never `rounded-full`. What sits
inside a control (the active segment of a segmented tab, a page number) uses
`rounded-control-inset`. Keep `rounded-full` for what is round by nature: avatars, dots, switches,
badges and chips.

## The `ds:` variant

Some differences are not a value. A radio shows a solid dot, a slider has a solid thumb, a disabled
control dims, a dialog title is semibold. For those there is a variant, declared in `globals.css`:

```css
@custom-variant ds (&:where([data-design-system], [data-design-system] *));
```

`ds:disabled:opacity-50` is one. The primary button's soft shadow, the outline button's white
ground and hairline shadow, and the white ground of a code figure are `ds:` classes too. Every
page carries the attribute, so a `ds:` class always applies.

## The catalog

The catalog is for the people who build the product, and nobody else sees it. The owner decided on
2027-01-01 that it is not shown in public, that nothing refers to it and that it runs as an app of its
own which does not start by default. Until then it stood on the site at `/design-system`, with a link in
the account menu of the dashboard, an entry in its search and a line in `robots.txt`. All of them are
gone, and that address is not found.

- It is `apps/design-system` (`@repo/design-system`): a root, a route table and five small route files
  around the screens in `packages/app/components/design-system`. `bun run dev:design-system` at the root
  starts it on `http://localhost:7777` (`DESIGN_SYSTEM_PORT`), and so does `s` on the pane
  `design-system 7777` of `bun run dev`, which is listed and stopped like the admin pair.
- It has no `build` and no `deploy` script, no Worker and no wrangler config, so `bun run build` and
  Workers Builds pass it by and nothing can ship it. It answers on 127.0.0.1 alone.
- It reads nothing from envless and asks no API anything: what it draws is sample data, and the address
  of the API it prints is `api.example.com`. So it is the one dev server that does not touch production's
  data, and an agent may start it to look at a component. Its root (`DesignSystemRootLayout`) is the
  document every page has (`DashboardRootHtml`) without what the site and the app add: the visit, the
  activity and the script that hands a signed-in person over to the dashboard.
- Its pictures and icons are the site's own (`publicDir` is `apps/web/public`). The product's own letters,
  which the Brand page shows, are files of this app (`letters/`, written by `bun run mail:previews` in
  `apps/api`), and its dev server answers them at `/letters/<id>.html`. They are in no public folder.
- It also serves the two sheets the picture scripts draw from, outside the catalog's frame:
  `/cover-sheet` with the cover of every blog post and `/share-sheet` with the picture of every public
  page (`DRAWING_SHEET_PATHS`, `packages/app/constants/drawing-sheet-paths.ts`). They were addresses of
  the site until 2027-01-02. `bun run blog:covers` and `bun run share:pictures` in `apps/web` open them
  here, so drawing a picture needs this app running and no dev server on production's data
  (`docs/dashboard.md`, The blog and Pages made at build time).
- `apps/api/test/design-system-app.test.ts` holds all of it: no address, route, list for search engines,
  message or style sheet of the product names the catalog, no screen loads a file of it, the two sheets
  are pages of this app and of nothing else, and its app has nothing that builds or ships it.

The repository is public, so its source can be read there like the rest of the code.

The routes are `DESIGN_SYSTEM_APP_PATHS` (`packages/app/constants/design-system-app-paths.ts`): the
overview at `/` and one page per group of components at `/<page>`.
Their copy is typed constants and plain text, not
message keys, because only people building the product read it. The exception is a constant of
these files that a dashboard screen shows too, because a customer reads it there: the labels,
limits and columns of the metrics (`design-system-metrics.tsx`), the columns of the emails table
(`design-system-data.tsx`), the languages, setups and fallback title of the docs panel
(`design-system-api.ts`), the hints of the command menu (`design-system.ts`) and the command menu
itself (`lib/design-system-commands.ts`). Those are message keys under `dashboard`, named after
their file (`dashboard.designSystemMetrics.eventList.delivered.label`), since 2026-12-12.

- `packages/app/constants/design-system-pages.ts` is the registry. A page is one entry: its id, its
  group in the sidebar, its title, description and icon, and its blocks. Each block is loaded on
  its own, so a page that fails does not take the others down.
- `packages/app/components/design-system/pages/<page-id>/` holds the blocks of a page. A block is
  a component that returns `DesignSystemExample` cards. The folder's name must be the page id,
  because the generator files the components a card draws under the name of its folder.
- A card names what it shows: `<DesignSystemExample title="Slider" uses={['slider']}>`. `uses` is
  the file under `packages/ui/components`, without the extension. The card prints each name with a
  button that copies its import line (`import { Slider } from '@repo/ui/components/slider'`), which
  is how a screen gets what it needs.
- `bun run inventory` (in `apps/design-system`) reads every `uses` and every component file and
  writes `constants/design-system-inventory.generated.ts`: every component file, the names it
  exports, and the page that draws it. The All components page, the import lines and the search
  (`mod+k`, which also finds a component by an exported name such as `DialogContent`) are built
  from it, so run it after adding a card or a component. It refuses a name that is not a real
  file, and `--check` fails when the file is stale.

To add a component to the catalog: draw it in a card on the page it belongs to, name its file in
`uses`, and run the generator. To add a page: add its id to `DESIGN_SYSTEM_PAGE_IDS`, an entry to
the registry and a folder with its block.

The builds of the site and of the dashboard leave three weights of every icon out, thin, light and
duotone, since 2026-12-23: no page draws them, and they were half of each icon's file
(`usedIconWeightsOnly` in `packages/app/vite.config.ts`). A build stops on a component that asks for
one of them. The admin panel has all six.

The catalog sets the icon weight to regular through `IconContext` (`DESIGN_SYSTEM_ICON_CONTEXT`),
as every frame of the product does, and passes no accent to `ChartAccentContext`
(`packages/ui/lib/chart-accent-context.ts`, a file of its own so that a frame that sets it does not
bring the charts; `DESIGN_SYSTEM_CHART_ACCENT` is `null`), so a chart takes its ink from
`--accent-solid`.

Icons are outlines. The owner asked on 2026-12-05 for "outline icons mostly everywhere", the
GitHub mark and the star first, so the site, the docs and the blog draw no filled icon: an icon
takes the regular weight of `DESIGN_SYSTEM_ICON_CONTEXT`, and `weight="fill"` is not written on
a public page. Four fills are left on purpose, because each one says a state and not a style:
the icon of the current item in the sidebar, the assistant's spark while it is asked something
and beside its answers, the check of a change it has made, and the two warnings on a step of a
flow. The marks on the sign-in buttons are the providers' own, as he asked the same day.

## Charts

Charts are drawn plain: smooth lines with a soft fill, solid columns and solid ranked bars. One
chart kit (`packages/ui/components/dither-kit`) draws them, so axes, grids, tooltips and
every analytics component (`StatTile`, `ActivityArea`, `Columns`, `StackedColumns`, `RankedBars`,
`EntityStack`) are shared and no chart exists twice.

- `ChartSurfaceContext` (`dither-kit/chart-surface-context.tsx`) says which surface to draw. Its
  default is `CHART_SURFACES.DITHER`, a small pixelated canvas with a dither pattern, which the
  Surface card of the catalog's Charts page draws beside the plain one. The site's frame, the
  dashboard, the admin and the catalog set it to `CHART_SURFACES.PLAIN`, and a new screen does the
  same in its layout.
- `PlainCanvas` (`dither-kit/plain-canvas.tsx`) is the plain surface: an SVG that reads the same
  scales and bands as the canvas. `AreaChart` and `BarChart` choose between the two.
- A series may carry its own colour (`StackSeries.color`), which the metrics screen uses to give
  delivered, opened, clicked, bounced and complained a fixed colour each. Without one, a series
  takes its slot of the chart ink as before.
- `EntityStack` takes `overlaid` for lines that each start from zero, `height` and `format`.
- A chart inside a text, in a blog post or a guide, is `PixelTally` (`docsTally`), which is not a
  second `RankedBars`. A reader of a text has no pointer to hover with, so the chart shows squares to
  count: `unit` says under it what one square is, and each row ends in its value. All of its groups
  share one scale and one ink, and there is no axis and no legend. With `total` a row draws the squares
  that are not filled too, for a count out of a known number, and `lines` is how many rows of squares
  stand on each other. `code` sets the labels in the monospaced face. The rows are a real list in the
  HTML with the squares hidden from a screen reader, and the page's Markdown twin has them as a table.
  The squares are one size on a phone and half as large again from a box of 576 pixels. A chart
  with a row longer than 20 squares (`PIXEL_TALLY_LONG`) draws all of them at two thirds of the
  size in a box under 336 pixels, so that the values stay inside the frame on the smallest phone.
- A chart sits flush in its panel. The labels of the y axis start at the left edge of the panel's
  content, under its title, and the plot and its grid lines run to the right edge, under the
  panel's action (`DEFAULT_MARGINS` has no right margin, `YAxis` anchors its labels at the start).
  The first and the last label of the x axis stay inside the plot (`tickAnchor`), so nothing
  sticks out past the edge. That moves them towards their neighbours, so the axis leaves one and a
  half label widths from one label to the next (`TICK_EDGE_SHARE`), and a narrow chart shows fewer
  labels rather than two that touch. The owner asked for this on 2026-11-29 ("why the graph feels more
  inside, we need to align everything"): the labels used to sit against the plot, 36px in from
  the title, and the plot stopped 12px short on the right. A new chart takes the kit's margins
  as they are and does not pad itself. The sentence under a panel's title is one line from 640
  pixels up, so that two charts side by side start at the same height, and it wraps on a phone.

## The shell

The frame of a signed-in page is a set of components in `packages/ui/components/shell`, and the
catalog itself is built on them. Since 2026-12-05 it carries one thing of the public site,
which the owner asked for so that the dashboard reads as the same product ("the same theme ...
as homepage, put somewhere a little of decoration"): the names of the sidebar's groups are
stamps. A band of grey pixels at the foot of the sidebar came with them, and he had it taken out on
2027-01-01, so no pattern is drawn in the dashboard's frame. The docs' sidebar lost its own the
day after, at his word too (`docs/dashboard.md`, The docs).

- `AppShell` lays out a sidebar beside a column, holds whether the sidebar is collapsed, and turns
  the sidebar into a sheet on a phone.
  The sidebar and the page run to the edges of the window. Only while a panel is open beside them
  do they sit in one rounded frame, with 8px of a slightly different ground (`--shell-outer`)
  around it. Until 2026-12-22 the frame was always there. That day the owner found the space
  around it too much, and asked for it only while the chat is open, with a smooth change from one
  to the other. No screen asks for the frame: `AppShell` draws it when its `panel` is open and the
  window is wide enough to hold the two side by side, so the docs panel brings it in as the
  assistant does.
  The `panel` opens on the right, 400px wide or 520px with `panelWide`. Below 1024px it is a
  sheet, and there is no frame. There is one panel at a
  time: the dashboard puts the assistant or the reference of the page in it. What is passed as
  `footer` is a thin bar under the page, below a hairline that belongs to the frame. While a
  `Studio` is on the page and a panel is open, the frame gives up its
  own surface, so the studio's bar lies on the ground and the studio's frame is the only one.
  The slot that holds the sidebar is a grid with one row that cannot grow past the frame: that is
  what keeps the head and the foot of the sidebar in view and lets only the navigation scroll.
- **The panel and the frame are one movement.** The width of the panel, the space around the page,
  its corners and the ground all change over the same 300ms on the same curve
  (`SHELL_MOTION_CLASS`), so anything new that changes with the panel takes that class too. While
  it slides shut the panel keeps what it showed (`useShellPanel`), and nothing in it can be
  reached. Then it is emptied, and opening it again starts its content anew, which is what puts
  the cursor back in the prompt. The panel cuts off what does not fit with `overflow-clip`, never
  `overflow-hidden`: a hidden overflow can still be scrolled, and putting the cursor in the prompt
  scrolled the panel sideways while it opened. With reduced motion the change is at once.
- `ShellSidebar` takes a `header`, the navigation as children and a `footer`.
- `ShellBrand` is the first row of the sidebar: the logo, an `actions` slot (the theme icon) and
  the button that collapses the sidebar. Collapsed, it is the mark alone, which turns into the
  button to open the sidebar again when pointed at. The logo is a link, with `href` and `label`
  as props: the dashboard sends it to its own first page, and from that first page to the site,
  with `?noredirect=1` so that the site does not send a signed-in person straight back
  (`docs/dashboard.md`, The home address and a signed-in visitor). A build with no site, as on a
  server of one's own, sends it to that first page from there too (`brandTargetOf`).
- `ShellNav` draws groups of items from data (`ShellNavGroupData`): an icon, a label, and
  optionally a link, a count or a badge. Collapsed, an item is its icon with a hint. The highlight
  of the current item slides to the next one.
- `ShellWorkspaceSwitcher` lists the workspaces and, under them, any `groups` of links: the
  dashboard puts the pages of the workspace's settings there (usage, billing, team and so on), so
  settings is not an item in the navigation. On one of those pages the navigation lists them instead
  (The dashboard, below). `ShellUserMenu` and `ShellSearchButton` are the other two.
- There is no top bar. `ShellMain` is the scrolling column and `ShellPage` the page container:
  breadcrumbs, the title, a description, actions and a toolbar. `ShellMain` is positioned, and the
  shell clips what leaves it, because text that is hidden for screen readers is placed absolutely:
  without a positioned scroller around it, such text far down a long page made the whole window
  scroll past the footer. Breadcrumbs show only on a page
  that sits under another one (an email under Emails), never on a root page. The layout provides
  them once through `ShellCrumbsContext` (`<Breadcrumbs ancestors items>`). In a row that is too
  narrow the last one ends in an ellipsis.
- A page title is words only: no icon tile before it, on a list page or on the page of one
  thing.
- A picture of the product on the site or in the docs is drawn from the same components as the
  screen, and it is one picture to a reader and to a search engine. So inside it a page title and
  the title of a panel are no headings, and a tab with an address is a button and no link.
  `FigureContext` (`packages/ui/lib/figure-context.ts`) says so to `ShellPage`, `StudioTitle`,
  `Panel`, `PageTabs` and the sign-in form, which take their tag from `SHELL_TITLE_TAGS`.
  `SiteWindow`, the homepage's console and the chart of the metrics page provide it, so a picture
  inside a `SiteWindow` needs nothing. Before 2026-12-22 the guide to broadcasts had four `h1`.
- The controls of a header are one height, 32px: a small `Button` or `ActionButton`, an icon
  button of size `iconSmall` (`UndoRedoButtons`), a `SelectTrigger size="sm"`, a `FilterMenu` or
  `TimeRangeFilter` with `size="sm"`, and a switch of size `PANEL`.
- Every control that opens a choice has one look: `controlTriggerVariants`
  (`lib/control-trigger.ts`), used by `SelectTrigger`, `FilterMenu`, `TimeRangeFilter`,
  `FilterSelect` and `MoreMenu`. The card fill, the value in the foreground, a muted icon before
  it, the muted caret at the end, and one hover and open fill. `size` is `sm` (32px, in a header),
  `md` (36px, in a toolbar) or `lg`, and `width` is `fill`, `filter` (176px, every filter of a
  toolbar, so the row does not shift when a range is picked) or `fit`. The search field and a
  filter chip stand on the same box (`CONTROL_BOX_CLASS`). On 2026-12-06 the owner saw the time
  filter beside two selects and asked why they did not match: it was a see-through ghost button
  with grey text. Their order is the page's own
  buttons, then the docs button the frame adds, then the three dots. `ShellPage` and `Studio`
  keep that order by themselves: each holds a slot after the docs button
  (`lib/shell-menu-slot-context.ts`), and `<MoreMenu header>` draws itself in that slot through a
  portal, at 32px, wherever it is written among the actions. So a screen never places the three
  dots by hand, and focus order is the order on screen. Without `header` the menu stays where it
  is written, at the 36px of a toolbar.
- `Studio` (`components/shell/studio.tsx`) is the frame of an editor: the place where one thing is
  made, such as an automation, a template or a broadcast that is still a draft. While one is on the
  page the sidebar tucks away (`AppShell` holds `studio` in its context, and `Studio` sets it while
  it is mounted), so the work gets the whole window. Only the page can do that: what is drawn in
  the panel beside it gets a context whose `setStudio` does nothing, since the docs panel shows
  pictures of editors, and the one on Automations took the sidebar away until 2027-01-02. It has a bar on the page ground (the way
  back with its name, the title, badges, then the actions and the docs button of the layout) and
  under it one surface that fills the rest, in which the screen lays out its panes. It runs from
  edge to edge under a hairline, and is a rounded frame while a panel is open beside it. Nothing
  scrolls but the panes. The way back is a link with the go-to keys of the list in its hint. Its
  parts: `StudioTitle` is the title, which becomes a field when it is clicked (Enter or leaving it
  renames, Escape gives up). The field is exactly as wide and as high as the words it replaces,
  with a ring in place of a border, so clicking the name moves nothing beside it: it sits in a
  one-cell grid with a hidden copy of its text, which gives it its width. `StudioFigures` is a row of small totals with their detail in a hint,
  and `StudioPane` is one pane with a title row. `PageTabs` takes `barClassName` and
  `trailing`, which is how a studio puts its underlined tabs and its figures on one row above the
  panels: `DASHBOARD_EDITOR_BAR_CLASS` stretches the list to the height of the bar, so the line
  under the chosen tab sits on the border, and `DASHBOARD_EDITOR_TABS_LIST_CLASS` drops the
  list's own line.
- `ShellMobileBar` is the one bar a phone gets: the button that opens the navigation, and the logo.
  A studio hides it: its own bar has the way back.
- `EmailPreview` (`components/email-preview.tsx`) draws a message the way an inbox shows it: the
  subject and the sender on a small head, and the body under it as a sheet on the page ground, at
  a desktop width or a phone's. HTML is only ever drawn inside `EmailBodyFrame`, and a message
  with no HTML shows its plain text. A message the frame cannot make safe is not drawn, and an
  `EmptySlot` says so in its place (`docs/dashboard.md`, The platform, Receiving). The version history of a template uses it. The template and
  the broadcast studios show `EmailPreviewBoard` instead (The email editor).
- `EmailBodyFrame` is as high as the message in it, and since 2026-12-27 it measures again when its
  width changes, so a message that wraps on a narrow window is not cut off. `minHeight` is the least
  it takes: 0 in a thread, where a short answer is a short card. `scheme` says which colours the
  message is asked for. In a thread it is the theme of the page (`useEmailScheme`), and a message that
  paints colours of its own without saying it has dark ones stays as it was written, on white.
- **Rows that are ticked.** `useRowSelection` (`hooks/use-row-selection.ts`) holds which rows of a
  `DataTable` are ticked: one by one, a range with Shift, or all of the page. A row that leaves the
  list leaves the choice, and Esc clears it. `SelectionBulkBar` is the bar that says how many there are
  and what can be done with them. It stands at the foot of the page column (`FloatingBarSlot`, which
  `AppShell` gives), so it covers neither the assistant nor the docs panel. The threads of an inbox use
  both (`docs/dashboard.md`, Inboxes, The screens), and so do its drafts. Give a list ticks only when
  its rows are often changed together: one row has its three dots. The bar shows three actions and
  keeps the rest behind its own three dots, each with its key. An action of the kind `menu` opens a
  list of `options`, and an option with a `heading` starts a new group under those words. To open such
  a menu from a key, hold its `open` and `onOpenChange`: while it is open it stands in the bar itself,
  even when it is one of those behind the dots, and `onCloseAutoFocus` says where the focus goes back
  to. What asks first keeps its words while the dialog fades out.
- Beside them, at the root of `components`: `Breadcrumbs`, `CommandMenu`, `PropertyList`,
  `Timeline`, `IconTile` and `UsageMeter`. A crumb with an `icon` is drawn as a small `ToneTag`,
  which says what kind of page this is: the blog has its category there, and the dashboard, which
  shows no tone, uses none. An `IconTile` takes an `icon`, or a `brand` for a
  company's mark in its own colours. A `UsageMeter` with `limit: null` counts something that has no
  limit: the number stands alone and no bar is drawn. Its bar is red at the limit, and with `goesOn`
  it stays amber there, because nothing stops: so are the emails of a paid plan past its number.
- `PropertyList` is a list of facts in columns, each cut to one line. An item with `whole` is
  written out in full on as many lines as it takes: what a person is about to confirm is never cut,
  as on the assistant's card. With `variant={PROPERTY_LIST_VARIANTS.ROWS}` it
  is a row for each value a person takes somewhere else (`PropertyRow`): the label, the value and
  a button that is always there and says Copy. An item holds a `value`, or `tokens` for a value
  in code, which are drawn in the colours of a code sample and copied as plain text. The token
  kind `HOLE` marks the part a reader replaces with their own, on an amber ground. `CodeTokens`
  draws the tokens of these rows, of `CodeFigure` and of `CodeEditor` alike. The owner asked for
  it on 2026-12-22: the boxes with what to paste were too plain, and the values in them were to
  stand out in colour. An item that is an amount has `counted: true` and counts when it changes
  (Motion, Numbers that change).
- `ShellStatusBar` is the footer: a thin bar with two slots. On the dashboard it holds "Ask
  anything" and nothing else. Docs and Status are in the account menu at the foot of the sidebar
  (`ShellUserMenu`): Docs opens the developer docs, and Status opens the status page, with the
  state of this workspace's services as a dot beside the word. The dot says the state in words
  while the pointer is on it, and a screen reader hears it with the item. Every item of a shell
  menu has an icon: `ShellMenuAction` requires one. An item takes `external` to open in a new
  tab and `mark` for a small mark beside its label. The status page is the address
  in `VITE_PUBLIC_STATUS_URL` (`statusPageHref` in `lib/site-urls.ts`), and `PRODUCT_STATUS_URL`
  (`status.` on the product's domain) while that is empty. The footer of the site links to the
  same place, and the site's `/status` redirects to `PRODUCT_STATUS_URL`.
- `PlanUsage` is the card at the foot of the sidebar: the plan and its limits as meters. With
  `href` the whole card is one link (the plan's name is the link, stretched over the card), so
  there is no "Manage" beside it. The foot of the sidebar has no line above it: the list above
  fades out as it scrolls. The dashboard gives it the two sending limits only (emails and marketing), with no
  reset date: every other limit is on the Usage page of the settings. Given more items than
  `visible` and both `moreLabel` and `lessLabel`, it shows the closest to their limit and unfolds
  to all of them, which the catalog still shows.
- `ScrollFade` (`components/scroll-fade.tsx`) is the area that scrolls: a `div` that fades its
  content out at the top edge once something is above, and at the bottom edge while something is
  below (`useScrollEdges`, and a mask of 32px). Every area that scrolls is one, so a list never
  ends on a hard cut: the navigation of the sidebar, the page column (`ShellMain` does the same
  on its `main`), the thread of the assistant, the body of a dialog, the panes of a studio, a
  sheet's body and the preview of an email. Menus do not fade. Write a new scrolling area as
  `<ScrollFade>`, never as a bare `overflow-y-auto`. With `horizontal` it scrolls sideways and
  fades the left and the right edge instead (24px), as the row of the email preview board does.
  What is scrolled into view, by the keyboard's focus or by code, stops clear of the fade: the area
  keeps a scroll padding as deep as its mask. Until 2027-01-02 the open page of the docs' sidebar came
  to rest under the fade, half grey.
  An area that holds nothing a keyboard can stop on, as the preview of an email, names itself with
  `reached`: while it scrolls it is a group with that name that Tab stops on, so the arrow keys
  scroll it in every browser, as a block of code does (`CodeScroll`).
- A page has one width. `ShellPage` centres its content at 1320px on every screen of the
  dashboard and the catalog (`SHELL_PAGE_CLASS`), so nothing shifts sideways from one page to the
  next. There is no wide or narrow variant: a page that needs less lays its content out inside.
- The `action` of a `SectionHeading` (the heading of every `SettingsSection`) stands at the end of its line,
  and under the text where fewer than 160 pixels would be left for it, as beside a long switch on a phone.
- In a `SettingsRow` the `badge` sits beside the title and only an `action` goes to the end of
  the row, so a mark such as "Soon" is read with the thing it is about.
- A tab switcher has an icon on every tab. `SegmentedTabs`, `SegmentedToggle`, `SegmentedLinks`
  and `PageTabs` require `icon` on an item, so a tab without one does not compile, and no icon
  appears twice in one switcher. Tabs switch between different things: the parts of a page, or two
  lists with their own columns, such as Automations and Events. A switch between kinds of one list
  is a filter, not tabs: Sent, Received and Suppressed are the first filter of the Emails toolbar
  (`DashboardEmailKindFilter`), and choosing one goes to that page.
- The views of a page or of a studio are underlined `PageTabs`, everywhere. On a page they sit
  under the title, in `ShellPage tabs`: Audiences, Contacts, Topics and Properties, and Automations
  and Events (`DashboardAutomationsTabs`). In a studio they are the bar above the panels (Flow,
  Runs and Settings; Design, Preview and Settings), the rail of the email editor (Blocks and
  Layers) and the docs panel (Guide, API, SDKs and MCP). A view is never a segmented switch in a
  header. `SegmentedTabs` is left for a switch inside content, such as the languages of
  `ApiReference` or a demo on the homepage, and `SegmentedToggle` for one value, such as desktop
  or phone. The owner asked for this on 2026-12-06 ("let's maintain the views within the pages
  consistent, everywhere"), and for the studios too ("Underlined everywhere").
- A code card with several languages (`CodeSamples`) carries its tabs in the head of the card
  (`CodeTabList`, through `CodeFigure tabbed`): each tab has the mark of its language, and the
  line under the chosen one sits on the border of the head, not above it.
- The rules that colour a sample are `RULES` in `constants/docs.ts`, tried in order at each place of a
  line. Those of a programming language end in one for a plain word, so that a name is coloured whole
  or not at all: without it, the end of `waitfor` was a keyword. In TypeScript the key of an object
  (`from:`) is a name too. A rule may ask for what stands before it (`after`): the first word of a
  shell command is coloured whatever it is called, and a `#` in YAML starts a remark only behind a
  space. Elixir and YAML are there since 2026-12-22, for the quickstarts of the docs.
- **A long file folds.** `CodeFigure fold` shows the top of a file with more than 32 lines
  (`CODE_FOLD_FROM_LINES`) and a button that says how many there are. It opens in place, and on
  closing the head of the card comes back into view, so a reader at the end of a long script is not
  left somewhere below it. The whole text stays in the page either way: a search in the browser, the
  copy button, a print and the Markdown twin have all of it. It is for a file that is taken as a whole,
  such as a script to run, and never for a sample a reader has to read: that one is made shorter.
- **A terminal** is `TerminalFigure` (`terminal-figure.tsx`): a card of one or more sessions, each the
  command as it was typed, with its copy button, and under it what it printed. A command and a request
  line are coloured, and so is JSON, and everything else is left plain. It takes `sessions` and a
  `label`, and `compact` for a narrow place. What it shows is printed by the real command, never typed
  by hand (`docs/dashboard.md`, The command line): a picture of a terminal that invents its answer is
  a drawing of the product, which a figure may not be. The copy button takes the command alone, without
  the `$` in front.
- **Dropdowns.** A dropdown is `Select` (`SelectTrigger`, `SelectValue`, `SelectContent`,
  `SelectItem`, and `SelectGroup` with a `SelectLabel`), or `SearchSelect`, which is the same
  thing for an array of options. A screen never decides whether a list is searchable: with
  `SELECT_SEARCH_FROM` options (eight) or more the same trigger opens a popover with a search
  field and the list under it (`SearchList`, so the arrow keys, Enter and the ranking are the
  ones of every other search), and a shorter list opens the plain menu. The rows look the same in
  both: a label, an optional `description` under it and `hint` at its end, and a check on the
  chosen one. `custom` lets a person type a value that is not in the list: the field then says
  "Search or type your own", a row "Use ..." follows the matches, never ahead of them, so Enter
  on a partly typed word still picks the match, and `custom.normalize` cleans what was typed
  (an event name). `SELECT_ANY_TEXT` is `custom` with no cleaning. The items are read from the
  `SelectItem` elements themselves (`lib/select.ts`), which is why they stay direct children of
  `SelectContent` or `SelectGroup`: a `.map`, a condition and a fragment are fine, an item
  wrapped in a component of its own is not counted. The owner asked for this on 2026-11-29, on a
  native `<datalist>` in the automation trigger: "this is not our dropdown ... dropdown
  everywhere with search when multiple items". A choice that is missing is marked as an input is:
  `SearchSelect invalid`, or `aria-invalid` on a `SelectTrigger`, gives it the red border. The
  browser's own `<select>`, `<datalist>` and
  `<input list>` are refused by `house/dropdowns-are-shared`.
- Every input shows a placeholder, the owner's rule of 2026-12-12: an example of what goes in it,
  as a message key, from `constants/dashboard-placeholders.ts` when it is one the screens share
  (a name, an address, a code, a password). A password shows masked dots and a key its prefix
  (`re_...`, `nm_live_...`), and both are typed into `PasswordInput`, which masks them and has a
  button to show them: the sign-in page's password moved to it that day. A code split into
  boxes (`InputOTP`) shows `0` in each, and the inline title of a studio shows its own label.
  `house/inputs-have-placeholders` refuses an `Input`, `Textarea`, `PasswordInput`,
  `SearchField`, `input` or `textarea` without one, or with an empty one, unless it spreads its
  props (the components themselves), is read-only, or is of a kind a browser draws no
  placeholder in (date, time, checkbox and the like).
- A field that takes several values is `TokenInput` (`components/token-input.tsx`, since 2026-12-27):
  each value is a chip with a cross, in one box with the text that is being typed. A comma, a
  semicolon, a space, Enter or Tab makes a chip once the text is a value, a pasted list makes one of
  each, and Backspace in the empty field takes the last one off. What counts as a value is the caller's to say (`read`), so what it
  cannot read stays as text and is shown as wrong, and nothing is dropped in silence. The recipients of
  an email use it.
- A switch that goes to another page is `SegmentedLinks`, which is the same pill made of links:
  the views of an API method in the docs (REST, SDK, MCP tool) are one, with `COMPACT` because it
  sits in a row after the words "View as". On the public site the big version of that is
  `FigureLinks`, the hairline cells of `FigureTabs` made of links: the changelog's tracks
  (`SITE_CHANGELOG_TRACK_ORDER`).
- `ApiReference` is a language switcher over `ApiSections`, which prints one block of code per
  action with its endpoint and a copy button. The homepage and the catalog show it with every
  form. The dashboard builds its docs panel on both (`DashboardApi`): four tabs, Guide, API, SDKs
  and MCP, and under SDKs a second row with one tab each for Node.js, Python, Ruby, Go, PHP,
  Java, .NET, Rust and the CLI (`DASHBOARD_API_SDKS`).
  Every tab starts with the title and the lede of its page under `/docs` and one link, "Open in
  the docs", which opens that page in a new tab. Guide lists the sections of the page's topic as
  links to them (`DASHBOARD_API_GUIDES`), and a screen with no topic has no Guide tab and starts
  on API. The docs content is fetched when the panel first opens, so the dashboard's own bundle
  does not carry it. The panel opens beside the page, where the assistant also opens, and brings
  in the frame as the assistant does (The shell), from the docs button (a book) every page gets from its layout through
  `ShellActionsContext`, from the command menu and with the D key: not while typing, not under an
  open dialog or menu, and not as the second key of G then D. The same button and key close it,
  and so does Escape. The button shows the D on its face, like the main action shows its N, and
  its tooltip only names it. The panel opens on Guide every time, and on API where the page has
  no guide: the tab is not remembered, the SDK language is.
- `AskPanel` is what the dashboard puts in the panel. Its header holds a new chat, earlier chats
  (`history`, `onHistory`) and close. The panel is always on the right: there is no docking. Under the thread are numbered
  example prompts (the keys 1 to 9 pick one while the prompt is empty), and the prompt can carry
  the page as context (`context`, a chip that toggles) and files (`onAttach`, `attachments`).
  `DashboardAsk` passes `onAttach` only with `attachable`, which is off by default, and the
  dashboard, the docs scene of the assistant and the catalog's example set it (`docs/dashboard.md`,
  Ask anything). The
  screen owns the conversation and passes `messages` in, each with any content, so the panel works
  with whatever assistant sits behind it. `AskActionCard` is the content an assistant answers with
  when it wants to change something: what will happen, the details, and a button to confirm. The
  dashboard wires it to the real assistant (`hooks/use-dashboard-ask.ts`, the `ask.*` methods), and
  only the catalog's example of the panel uses canned answers (`hooks/use-design-system-ask.ts`). The prompt takes
  the focus when the panel opens and after a new chat, focus returns to the button that opened the
  panel when it closes, and the thread scrolls inside the panel only. Where the panel is drawn as
  an example on a page, pass `autoFocus={false}`.
- `ThemeSwitch` sets the theme: auto (the device's, and the default), light or dark. It is one
  icon, the current choice, and a click steps to the next one. There is no menu. It writes through the same `next-themes` provider as the rest of the app, and it
  keeps the app's wipe: the new theme grows in a circle from the icon.

Every word these components show comes in as a prop, so they carry no copy of their own, except
`ThemeSwitch` and the sidebar toggle, which read message keys the product already has.

## Keyboard

Everything works without a pointer, and a page says which keys it has.

- `Kbd` draws keys as caps, one per key, with an icon for a modifier or an arrow (Command, Shift,
  Enter) and no plus sign between them. A sequence reads "G then E".
- `ActionButton` (`components/action-button.tsx`) is the main action of a page: a button that
  shows its key and binds it (`<ActionButton keys="n">`). The key is off while a dialog or a menu
  is open. One per page, and on the dashboard it is always N. With `bind={false}` it shows and
  announces the key but leaves the listening to its owner, which is how the docs button shows
  the D that the dashboard's layout listens for. A key belongs on the face of its button: a
  tooltip is not the place a person learns it.
- `DropdownMenuItem` marks a link that leaves the tab by itself. When it is rendered `asChild`
  around a link with `target="_blank"`, it adds `NewTabMark` (`components/new-tab-mark.tsx`) at
  the end of the row: an arrow pointing up and right, and "Opens in a new tab" for a screen
  reader. Never draw that arrow at a call site.
- An `ActionButton` may sit inside a `Hint`: it keeps its own ref beside the one the tooltip
  passes down, so the key still presses it. A `Toggle` inside a `Hint` shows that it is pressed
  through `aria-pressed`, because the tooltip overwrites the `data-state` the toggle would use.
- `CommandMenu` (`mod+k`) is one surface: a prompt, sections of commands, each with its keys, and
  a row of hints. The dashboard builds its sections in `lib/design-system-commands.ts`: the action
  of this page, every page (with its go-to keys), what can be created, the settings, the theme,
  the preferences (the profile, animations and keystrokes) and help. A command with an `href`
  navigates, one with `onSelect` runs.
- `useKeySequence` (`hooks/use-key-sequence.ts`) binds a lead key and what follows it. The
  dashboard uses it for G then a letter (`DASHBOARD_GO_KEYS`).
- `ShortcutList` draws the keys of a product in sections. The dashboard opens it with `?`.
- A person can hide the keys ("Keystrokes" on the profile page, or the command menu). The choice
  is `app:key-hints` in the browser and `data-key-hints="off"` on the root
  (`lib/key-hints.ts`, `useKeyHints`), and one rule in `design-system.css` hides every `Kbd`.
  So draw a key with `Kbd` and nothing else, and it follows the choice. The shortcuts keep
  working. Content that is about the keys keeps them: wrap it in `data-key-hints-keep`, as
  `ShortcutList` and the pages of the catalog do.
- `AppShell` adds a "Skip to content" button as the first stop (`skipLabel`), binds `mod+b` to
  the sidebar, and `ShellMain` announces the title of the page after a navigation.
- Up and Down, Home and End move between the items of the sidebar and between the rows of a
  `DataTable`. Enter opens a row. `/` focuses the search of a list.
- An item of a menu that has a key shows it at its end (`keys` on `MenuActionItem`), in the menu of a
  row and in the one of a page alike.
- **Mail has keys of its own**, those people know from other mail apps (`useDashboardThreadKeys`, and
  the `keys` in `constants/dashboard-thread-copy.ts`). In the list of an inbox the down arrow goes to
  the first row, X ticks the row, E archives it or brings it back, U marks it as read or unread, `!`
  says it is spam or not, and Backspace moves it to the trash. L, V and A open the menus for labels,
  folders and who takes care of it. They act on the ticked rows, or on the
  row with the focus when none is ticked. When a row leaves the list, the focus goes to the one that
  took its place (`useDashboardListPlace`), so E, E, E goes through a pile. In a thread the same keys
  act on the thread, R answers, F forwards, and J and K go to the next and the previous thread of the
  list one came from. None works while somebody types, under an open dialog or menu, or as the second
  key of G, and those of a thread rest while an email is being written in it.
- In the text of an email `mod+k` makes a link, as in every editor, and does not open the command
  menu. `mod+Enter` sends. Enter alone never does (`docs/dashboard.md`, Inboxes, The screens).
- A dialog with a form focuses its first field, Enter submits it and Esc closes it.
- A create dialog on the dashboard is open while the address carries `?new=1`
  (`useDesignSystemCreate`), so the command menu can open it from any page.
- The pages were checked with axe in both themes. What it found is fixed in the components:
  status text and small captions now pass 4.5 to 1, a tab always has its panel, key caps and
  avatars are labelled once.

## On a touch screen

The owner asked on 2027-01-01 for "a deep check for mobile responsive" and for the best practices of a
phone. What follows holds on every surface, and a new screen gets it from the components.

- A finger needs about 44 pixels. One variable, `--control-grow` (`styles/globals.css`), is 0 for a
  mouse and 8 pixels on `(pointer: coarse)`, and every shared control adds it to its height: a button, an
  input, a dropdown and a segmented switch of 32 pixels is 40 on a phone, one of 36 is 44, and rows of
  the sidebar and items of a menu are 44. So a new control writes `h-[calc(2rem+var(--control-grow))]`
  and not `h-8`. The bar of a studio takes 4 pixels in place of 8 on a phone, so that its buttons stay on one
  row, and its icon buttons take `STUDIO_ICON_ACTION_CLASS`. The desktop looks as it did.
- What must stay small to the eye, such as a switch, a checkbox, an icon button, a breadcrumb, the cross
  that takes a label or a recipient away (`CHIP_REMOVE_CLASS`) or a "read more" link, carries the class
  `touch-target`. It adds an area nobody sees around the control, up to 44
  pixels, and never more than `--touch-reach-x` and `--touch-reach-y` on each side (half a rem unless it is
  set), so two that stand beside each other do not take each other's taps.
- A picture of the product is no control. `data-figure` on it (`SiteWindow` has it) sets the growth back to
  nothing and takes the areas away.
- Text that is typed is 16 pixels wherever a finger types it, because an iPhone zooms the page for anything
  smaller. A smaller size is written `md:pointer-fine:text-sm`, never `md:text-sm`: a phone on its side is
  wider than `md`.
- No text is smaller than 11 pixels, apart from the line under the logo that names the platform, which is
  part of the mark at 10, and the small copies of a screen inside a picture.
- Keys are not shown where there are none: a key cap hides on a touch screen with no hover, and so does the
  line of keys under the command menu. The docs and the catalog keep them (`data-key-hints-keep`).
- A list never runs off a phone. A column that hides (`hideBelow`) may say with `stacked` what it shows
  on a second line under the name of its row until there is room for it, as the subject and the time of an
  email do, or the address and the role of a member. The line says the name of the column to a screen
  reader. Under 320 pixels of room its parts stand under each other. Records somebody has to copy are a
  list of their own there (`DashboardDomainRecords`), since a second line cuts them.
- What scrolls sideways can be reached with the keyboard: `CodeScroll` for code, `DataTable` and
  `ResponsiveTable` take the focus and a name while they are wider than their place, and only then.
  A `DataTable` keeps both when it was scrolled to its end, so the way back is there too. One whose rows
  open something takes no stop of its own: its rows take the focus, and the browser scrolls to the one
  that has it.
- The name a screen reader is given begins with the text one sees, so that somebody who speaks to the phone
  can say what is written on the button. A row of an inbox is named by who wrote and then the subject, as
  it reads, with "unread" at the end.
- A grid names its first column too (`grid-cols-1`). Without it the widest word of a card decides how wide
  the page is on a phone of 320 pixels.
- A phone on its side is 390 pixels high: the sidebar then scrolls as a whole, and a menu never grows
  past the screen.

How it was checked: every page of the dashboard, the admin and the site in a browser with touch at 320,
390 and 768 pixels, light and dark, and 844 by 390, with axe, the size of every target measured and every
dialog open. The dashboard had sample data for it: emails, domains, an inbox with threads, a note and a
draft, and a template made of blocks.

One thing is not for a phone: the editor that builds an email from blocks shows the email and its subject
under 768 pixels and says that adding and styling blocks needs a wider screen.

## The item you are on

The item that stands for the page shown or the choice already made does nothing: the sidebar
entry of the page, the open tab, the chosen option of a dropdown, the current workspace in the
workspace menu, and the page itself among the results of Search. It keeps the default cursor, and
a click on it changes nothing, except that the menu, sheet or dialog it sits in closes. The owner
asked for it on 2026-12-06 and called it a main rule ("we should have cursor default and no click
action on that everywhere").

- A link to a page of the app is `PageLink` (`components/page-link.tsx`): React Router's `Link`
  with one difference. When its address is the page shown (`useCurrentPage` in
  `hooks/use-current-page.ts` compares the path and the query, and a link with a hash is never
  current), it marks itself `aria-current="page"` and `data-current`, and cancels its navigation
  after the click handler it was given has run. That order is what lets a Radix menu item, a
  `NavigationMenu` link or a `SheetClose` wrapped around it still close. `current` forces it, for
  a tab whose value is the chosen one. The sidebar, the workspace and account menus, `PageTabs`,
  `SegmentedLinks`, the breadcrumbs, the docs' sidebar and tabs, the site's header, footer and
  phone menu and the template filters all use it. Never put React Router's `Link` in an item of a
  menu, a sidebar, a header, a footer or a tab list.
- Code that navigates by itself asks `useCurrentPage` first: `CommandMenu` closes and stops when
  the chosen row is the page shown, so do the docs search and the go-to keys of the dashboard.
- A choice that is not a link guards itself: Radix's tabs, selects and radio items ignore the
  chosen value, `SearchSelect` returns early when the value does not change, the workspace menu
  gives the current workspace no `onSelect`, and the button of the current page in a pager is
  disabled.
- The cursor is one rule in `styles/globals.css`, beside the rule that gives every control the
  pointer: `[data-current]`, an active tab, a checked option, menu radio item or radio, an option
  holding `[data-chosen]` or `[data-current]`, and a label around a checked radio get
  `cursor: default`, with `!important` because some components still carry `cursor-pointer`.

## Motion

- The highlight of the current item in the sidebar, the underline of `PageTabs` and the pill of
  `SegmentedTabs` slide to their new place in 320ms (`TabIndicator`). Since 2026-12-23 the browser
  moves it and not the motion library, which every page loaded for this alone. A new tab's line starts
  from where the old one stood (`lib/track-slide.ts`), measured inside the row that holds both, so a
  scroll in between changes nothing. Two rules for a new row: every line of one row has the same
  `layoutId`, and the row is a tab list, a glass track (below) or carries `data-tab-track`
  (`TAB_TRACK_SELECTOR`). A row whose tabs change size with the choice also takes a `SlideSnapshot`,
  which notes the old place before React draws the new one.
- The icon of a sidebar item leans and grows a little when the item is pointed at or focused.
  It is one class, `ICON_LIFT_CLASS` (`constants/ui.ts`), on an icon inside a row that carries
  `group/nav`: the dashboard's sidebar, the tabs of the docs, the rows of the site's header
  menus, the icon tiles of `FigureTabs` and the steps of `StepList`. A row of a dropdown lifts
  its first icon by itself (`MENU_ITEM_ICON_LIFT`).
- The docs move the same way since 2026-12-05, when the owner asked for it: the grey pill of
  the current page and the line of the current method in the sidebar, the line of the section
  being read in the list on the right, and the line under the current tab all slide
  (`TabIndicator`, with a `layoutId` of its own for the phone's copy of the list). The list on the
  right is one component,
  `DocsTocNav`, which the blog uses too. The line under a `FigureTabs` tab slides as well,
  except while it is the timed line that fills.
- A dropdown, a popover and a select open with one motion, `menu-liquid` (`MENU_MOTION_CLASS`):
  the surface grows out of the control that opened it, a little past its size and back, in
  300ms, and leaves in 130ms. The rows of a dropdown and the options of a select come in one
  after another, 24ms apart, starting from the side the surface opens on: a menu that opens
  upward, as the profile menu does, fills from the row next to its button and its rows rise with
  it. The owner found that menu looked unanimated while it filled from the far edge.
  The panel of the site's header does the same from its top edge (`nav-liquid`). With reduced
  motion each only fades. The keyframes and both classes are in `globals.css`. Never paste the
  old `animate-in zoom-in-95 ...` list on a new surface.
- One soft fill slides from row to row under the pointer and the keyboard, in every dropdown,
  select and searchable list (the command menu and the docs search too), in the panels of the
  site's header and in the segmented tabs. The owner asked for it on 2026-12-06 ("there is no
  transition in between of the links"). A surface is a track (`data-glass-track`, put on the
  element that scrolls) and a row is an item (`data-glass-item`). `installGlassTracks`
  (`lib/glass-track.ts`, installed by the root layout after the page has loaded) writes the
  fill's place into the `--glass-*` variables, and `globals.css` draws it on the track's
  `::before`, so it scales and scrolls with the surface. A track of the kind `highlight` (a Radix
  menu or select, `SearchList`) follows the row marked `data-highlighted`, so arrow keys and
  typing move it as well as the mouse. A `hover` track (the header's panels, the tabs) follows
  the pointer and keyboard focus. The active tab and disabled rows get no fill, touch never shows
  it, and with reduced motion it jumps instead of sliding. A row inside a track never paints a
  hover or highlight background of its own, which is what made the highlight jump. A colour that
  marks state (a checked row, a chosen option) stays. A hard-edged surface sets its fill with
  `EDGE_GLASS_FILL_CLASS`, the 5% of the site's menus.
- Every pixel pattern moves, on the site and in the docs: a `PixelField` is alive unless it is
  given `alive={false}`. It draws itself in when it is first seen (900ms), and then a wave
  crosses it every four seconds. In between, a pattern of loose squares twinkles, the hero's
  clouds drift (an eighth of the squares is measured again every 110ms, so all of it moves in
  just under a second), and a dithered one (the frame of a `FigureStage`, the edges of a
  `ToneBand`, the rise in a tall card of the site's menu) stays still and swells where the wave
  passes. The squares of a `PixelCorner` blink in turn. Two
  things stay still on purpose: the pictures that are drawn into files, which are a blog cover
  and a share picture. The bar of `PixelProgress` follows the
  scroll and nothing else. A field is only made when it is within 400 pixels of the screen
  (`PIXEL_NEAR_SCREEN`), and it draws only while it is on it. The owner said on 2026-12-05 that the
  hero's grid started late and slowly and that the other patterns did not move at all: the
  times are the `PIXEL_INTRO_MS` and `PIXEL_WAVE_*` constants in `constants/pixel.ts`. The one
  behind a hero starts with the page itself (Entrances on the public pages, below).
- A link inside the shell navigates with a view transition: the page column fades out and the next
  one rises in, while the sidebar stays still (`shell-main` in `design-system.css`). Pass
  `viewTransition` to a `Link`, or `{ viewTransition: true }` to `navigate`.
- A `Notice` fades in, since it mostly tells of something that has just happened. One that is part of
  a page from the start, as every note in the docs, takes `still`: what fades in on the first screen of
  a public page counts as painted only after the scripts (`docs/dashboard.md`, Pages made at build time).
- The content of a tab fades in (`TabsContent`, which also gives the tab its panel to point at).
  `SegmentedTabs` with no content of its own names no panel, so no tab points at something that is
  not on the page.
- A `Collapsible` that is open when the page is built does not unfold as the page opens. The
  animation starts at zero times the measured height, and there is none until a script measured it.
- The sidebar changes size over 200ms. A panel beside the page and the frame that comes with it
  move together over 300ms (`SHELL_MOTION_CLASS`, The shell).
- The theme wipe marks the root with `data-theme-wipe` while it runs, so the page column is part
  of the wipe and not of a page transition.
- Everything that changes when it is pointed at changes over the same time and on the same curve,
  on the site, the docs and the dashboard. The tokens are `--hover-duration`, `--hover-ease` and
  the two lists of properties, `--hover-colours` and `--hover-properties` (`globals.css`). A base
  rule gives them to every button, link, control with a role and element with a `hover:` class,
  and Tailwind's own `transition` utilities read the same duration and curve. A component that
  needs a transition of its own writes `transition-hover`, and never `transition-colors`,
  `transition-opacity` or `transition-transform` for a hover. The owner asked on 2026-12-05 for
  one shared hover everywhere ("this is very important"), and those narrow utilities were what
  made a copy button or the trigger of a select jump while its neighbours eased: 125 of them
  were replaced that day. A class with a `duration-`, an `ease-` or a `delay-` of its own is an
  animation and not a hover, and keeps its list. An element whose inline style already moves it
  (a motion component) eases its colours only, so the two do not fight.
- An underline that appears on hover is `EASED_UNDERLINE_CLASS` (`constants/ui.ts`): the line is
  always there and its colour comes in, because the line itself cannot ease. Never
  `hover:underline`.
- A text that changes while a person does something, such as a figure under a slider, sits in
  `SteadyText`. It stacks every text the slot can show (`sizers`), unseen, in one grid cell, and
  draws the current one on top, so the slot is as wide and as tall as its largest text at every
  width of the screen and nothing around it moves.
- A number that changes counts from what it showed to what it shows now, on the site, in the
  docs, in the dashboard and in the admin alike (Numbers that change, below).

All of it stops when the person has animations switched off, in the product ("Animations" on the
profile page, or the command menu) or in the system. Either one puts `data-animations="off"` on
the root: `installPreferences` (`lib/preferences.ts`) keeps it in step with the stored choice
(`app:animations`), with the system setting and with other tabs. The styles and the motion library
read that attribute, so use `motion-safe:` for an animation class and `useStillMotion` in code,
and a new animation follows it without more work.

**Numbers that change.** On 2026-12-22 the owner asked for one shared thing that makes the switch
from one number to the next, everywhere a number changes. It is `AnimatedNumber`
(`components/animated-number.tsx`).

- It takes a number, or the whole text the number stands in:
  `<AnimatedNumber value={m['homepage.pricing.estimateCovers']({ count })} />`. `textBetween`
  (`lib/animated-number.ts`) pairs the amounts of the old and the new text in their order and
  answers the text at any moment between the two, and `useAnimatedNumber` plays it over 450ms, fast
  at first (`constants/animated-number.ts`). The words are the new ones from the start. An amount
  takes the currency, the decimals and the unit of the new text, so 999 becomes 1.2K and 512 MB
  becomes 1.5 GB on the way. A change in the middle of a count goes on from what is shown, which is
  what makes it follow a slider.
- What is not an amount never counts: a date, a time, a period ("the last 7 days"), a version, an
  address, an id. A text without an amount, such as Free, switches at once, and so does everything
  while animations are off.
- React holds the final text at every moment. So a page made at build time, its Markdown twin and
  a number that is there for the first time are right and still.
- The blocks that show amounts do it by themselves: `StatTile`, `UsageMeter`, the legends of
  `EntityStack` and `StackedColumns`, `RankedBars`, `Pagination`, `StudioFigures`, the counts in
  `ShellNav`, `BulkActionBar`, and a column of a `DataTable` whose kind is `NUMBER`. A
  `PropertyList` holds codes too (the status of an answer, a port, a version), so an item that is
  an amount says so with `counted: true`. Anywhere else, put the number in `AnimatedNumber`.
- With `spoken` the text is a live region: a screen reader hears the final text once and none of
  the numbers on the way.
- What follows the pointer does not count, such as the tooltip of a chart, and neither do the
  ticks of an axis or the numbers of the pages.

**Entrances on the public pages.** The owner asked on 2026-12-05 for every marketing page to
move: every section, "the hero especially", on phones as well, "even 404 page". One component
does it, and it is CSS.

- `Reveal` (`components/reveal.tsx`) puts `data-reveal` on its element, with the travel, the
  delay and the length as custom properties, and `globals.css` plays `reveal-in`: the element
  comes from faint and from a short distance. What is in view when the page opens starts at 40%
  (`--reveal-from`, on `load` and `rest`), and what a reader scrolls to starts at nothing (`show`).
  Until 2026-12-23 both started at nothing, and a browser counts a text as painted only when it can
  be seen, so every headline was late by its own entrance in what search engines measure. No motion
  library is involved. So a page
  rendered at build time plays its entrances at first paint, before any script runs, and with
  scripts off everything is simply there.
- `when="load"` plays once as the page opens, and is for what a hero holds. The default,
  `seen`, plays at first paint when the element is in view then. One that is below the screen
  when the script starts is hidden (`wait`) and plays (`show`) when its top comes within 40px
  of the bottom edge. The observer counts everything above that line as seen
  (`REVEAL_MARGIN`), so a jump to the end of a page or a fast scroll leaves nothing hidden above
  the reader. There is one shared `IntersectionObserver` for each margin (`lib/reveal.ts`), and it says
  where each part stands. Until 2026-12-23 every part measured itself as it was mounted, and a page of
  a hundred of them made the browser lay itself out a hundred times before it took a tap.
- The props: `from` (`up`, `down`, `left`, `right`, or `still` for a fade), `delay`,
  `distance`, `duration`, `index` with `stagger`, `as` for the tag, `amount` (the share that must
  show, any pixel by default), `margin`, `once` and `enabled`.
- A group moves in turn. `data-cascade` on a `Reveal` plays its children one after another,
  60ms apart (`--cascade-step`), up to the tenth. `data-cascade="deep"` moves the grandchildren
  instead, which is what a hairline grid needs (`bg-border grid gap-px` with filled cells): the
  cells stay, what is in them rises, and the grey ground never shows through.
  `data-cascade-rows` does the same for the rows of a table inside it.
- Where it is: `HomepageSection` is a `Reveal` that only fades, so every section of every
  public page comes in. Inside the sections, the headings and ledes, the fact strips
  (`HomepageFacts`, `HomepageFactList`, `HomepageBandFacts`), `SiteSignposts`, `SiteLinkCells`
  (the related pages and the posts on a provider page), the side of a `SiteBand`, the plate of a `SiteFigure`, the rows of `FaqList`, the closing
  band, the rows of the blog and the sections of a post and of a legal page each have their
  own. The not-found, error and offline pages are built from the same blocks.
- The hero. Its `PixelField` fills in the first time it is seen, its densest squares first,
  then drifts, and a slanted wave crosses it on the times of every pattern (above). It draws only
  while it is on screen. The console rises in, each of its views swaps with a short entrance
  and its rows cascade, the open tab of `FigureTabs` draws a bar that fills until the next view
  (`turn`, `data-turn`), and the two stickers drop in and then float (`data-float`). The
  stickers show on phones too, smaller.
- The pixels of a hero start with the first text of the page. A canvas is drawn by a script, and
  the scripts of the app first have to arrive and take the page over, so on the live site the
  pixels came up to 1.4 seconds after the text. The owner saw that on 2026-12-22 and asked for
  them at once. So a `PixelField` that is `early` writes its pattern, its cell and its seed on the
  canvas (`data-pixels`), and `PixelStart`, the last thing in a `HomepageHeroSection` and in the
  first card of the docs, puts a script of its own in the page, about 4 KB on the way, that draws
  every such canvas as soon as the browser has read the hero (`lib/pixel-start.ts`,
  `lib/pixel-early.ts`). When the app takes the page over, `PixelField` goes on with the field that
  is already running, so nothing starts twice, and the script leaves the page. It is the same code
  the component runs: the plugin `pixelStartInPage` (`packages/app/vite.config.ts`) bundles it when the
  site is built and when its dev server starts, so start that server again after a change to the
  pattern's code. A page that is opened by a link inside the site needs none of it. The page the
  command line ends a sign-in on carries the same script (`bun run cli:page`, `docs/dashboard.md`,
  The command line).
- With animations off nothing waits and nothing plays: every rule is under
  `:root:not([data-animations='off'])`, the component hides nothing when `prefersStillMotion()`
  says so, and a pixel field is drawn settled.
- A line in a hero takes `when="load"`. Never animate a container that has a hairline ground:
  use `deep`. Never give a `Reveal` a threshold a tall section on a phone cannot reach: the
  default is any pixel, and a part of a section that never reaches its threshold stays hidden.

**Waiting.** The owner asked on 2026-12-05 for a loader "dotted to our thing", everywhere.
`PixelLoader` is nine squares in a grid, lit in a diagonal wave in steps, in the text colour.
`Spinner` draws it, so every spinner in the product is that loader, and so are the busy mark of
a `Button`, the loading toast, the save mark and the waiting rows of the site's figures. A
`Skeleton` is a block cut into small squares with a highlight that crosses it in steps, which
is what a table shows while its rows load and what a lazily loaded part of a page shows. The
app's first paint and the dashboard while it asks for the workspace show the loader alone in
the middle of the page. Loaders keep moving when animations are off, like a spinner did. Never
draw a round spinner or a pulsing grey bar again.

A status is a round dot (`StatusDot`), and `square` draws it as a small square, which is what
the public footer uses. A list of questions (`FaqList`) is a plain disclosure since 2026-12-05:
a button with `aria-expanded`, and the answer always in the page, `inert` while closed, opened
by a transition of the grid row. It was a Radix collapsible before, which leaves a closed
answer out of the HTML, so a crawler and a page's Markdown twin had the questions without the
answers.

## Empty states

An empty state is still: a small tile with an icon, a title, a line and at most two buttons. It
has no illustration and nothing in it moves. The owner sent the first version back on 2026-11-29
(three plates that drifted over a dotted floor): "we don't want this big animation". Do not bring
an illustration back.

The tile is grey (`bg-muted`) everywhere: a page with nothing in it yet, a search with no match,
an error and every small area. There is no coloured variant. A second version filled the tile of
a blank page with its feature's tone, and the owner sent that back the same day, 2026-11-29: "all
the empty states should be bg gray when the icon shows". A page with nothing in it yet passes its
feature's `icon`, as `<EmptySlot icon={Globe} ...>`. A table does the same through
`empty={{ icon, title, description }}`, and `dashboardEmpty` builds that for every list from
`DASHBOARD_BLANKS`. `tone` only colours the icon, and picks one when none is passed: grey for
`empty` and `search`, amber for `denied`, red for `error`.

Everything that can be empty says so with `EmptySlot`, and never with a line of grey text. That
holds for a whole page and for the smallest area alike, and `size` fits the block to the place:
the default for a page or a table, `COMPACT` for a card, a pane or a sheet (the ranking in a
metrics card, the variables under a preview, an email with no body, the conditions of a step),
`MENU` for a list inside a menu or a popover (a search with no match, the assistant's earlier
chats). The title is five words at most,
with no full stop, and the line under it says what would fill the place. `NothingToRank`,
`EmailPreview`, `SearchList` and `AskHistory` draw theirs themselves, so a screen that uses them
gets it for free.

## The dashboard

The dashboard started as a preview with sample data in the catalog. It now lives at
the root of the app, one route per screen, and every screen reads and writes through the API
(`docs/dashboard.md` covers the routes, the data and the API). A new screen starts as a copy of
one of them (`packages/app/components/dashboard/`, with its constants in the
`constants/dashboard*.ts` files). The screens are listed in `constants/dashboard-screens.ts`.

The sidebar has two groups, Messaging (emails, inboxes, broadcasts, audiences, templates, automations,
metrics) and Developers (domains, API keys, webhooks, logs). Settings open from the workspace
menu, and while they are open the sidebar lists their pages in place of the two groups, under a Back
item that leads to the page a person came from. The item of the page shown is the current one while its
first tab is open with no filter, and does nothing then. On another tab, or with a search or a filter in
the address, it leads back to the first tab as it opens (`current` on `ShellNavItemData`,
`dashboardSettingsPlaceAt`).

Every list page has the same anatomy:

1. A title and a description of seven words at most, and under them, when the page has views,
   its underlined `PageTabs` (`ShellPage tabs`), never a switch in the header.
2. One key action, a small `ActionButton` on N (`DashboardKeyAction`), whose label comes from
   `constants/dashboard-actions.ts`. It opens a create dialog. Buttons in a page header are the
   small size. Export is an item of the header's More menu (`DashboardExportMenu`), never a button.
3. A toolbar that is always there, also when the list is empty: a search (`/` focuses it), then
   the filters. The search sits at
   the start of the row and everything else at its end. The row is `SHELL_TOOLBAR_CLASS`
   (`constants/shell.ts`, `ShellPage` draws it) and the search takes `SEARCH_TOOLBAR_CLASS`
   (`constants/ui.ts`): it grows to 384px and no further, and its margin takes the space between.
   That holds for every row that spans its container. On a phone the search fills the row.
4. A `DataTable`. A list is drawn as a list: no page shows its items as a grid of cards, and none
   has a switch between the two. The owner removed the grid of Templates on 2026-12-06 ("we
   have only list items ... everywhere"). A picker of designs, such as the starter gallery, is
   not a list and keeps its cards. `DashboardPager` sits under the table of a list that pages.
5. Two empty states: the one with the feature's icon and the action when nothing exists yet, a
   shorter one when the search or a filter matches nothing (`dashboardEmpty` picks between
   them). Both have a grey tile.
6. `contentLabel="Results"` on `ShellPage`, a hidden heading before the list, so headings do not
   skip a level and a screen reader can jump past the toolbar.

The simple create dialogs are one component driven by a list of fields
(`dashboard/dashboard-create-dialog.tsx`). The dialog waits for the API and stays open when the
API refuses, so the person can fix the value and press Enter again.

"New template" and "New broadcast" open a gallery in place of that dialog
(`dashboard/dashboard-starter-gallery.tsx`, with its state in
`hooks/use-dashboard-starter-gallery.ts`). It is one dialog, 60rem wide and at most 48rem
tall: a name field, a search, the categories as a filter select, and under them the cards,
which are the only part that scrolls. A screen that needs more than a name gives it `fields`, rows
of the create dialog drawn beside the name (`DashboardCreateFieldRow`) and handed back in the
choice: New broadcast gives the audience, and Create waits for a required one.

- **The cards.** The first two are the blank starts, "Blank, from blocks" and "Blank, HTML". The
  rest are the ready-made templates the API lists (`templates.starters`, `docs/dashboard.md`,
  Starters). A card is a `ThumbCard`: `selected` draws its ring and `detail` is the two lines of
  plain words under its title. The sheet in its well is an `EmailThumb`. Given `html` it draws
  the real message in a locked `EmailBodyFrame`, 640px wide and scaled down to the card, always
  in the light scheme, since a starter carries dark colours too, and without it the grey bars,
  which is what a card shows while its preview loads.
- **The grid** is a `VirtualGrid` inside a `ScrollArea`, so only the rows near the view are in
  the page. The area carries the fade of every scrolling area (`SCROLL_FADE_CLASS` on a wrapper,
  `useScrollEdges` on the viewport), since a `VirtualGrid` needs a `ScrollArea` and not a
  `ScrollFade`.
- **The looks.** A ready design comes in six looks. While one is picked, the foot shows all six
  as small sheets (`DashboardStarterStyleChoice`, one `DashboardStarterLook` each): the real
  message drawn in that look, with its name and a line about it in the hint. A click picks the
  look and the picked card is drawn again in it. They are buttons with `aria-pressed`, and they
  sit in the foot, whose height they do not change, so picking a card moves nothing.
- **Previews** come from `templates.starter`. A card asks for its preview only while it is on
  screen (`useInView`), and `hooks/use-dashboard-starter-previews.ts` sends the requests one
  after another, so the API compiles one starter for a request and never a batch. What arrived is
  kept for the session.
- **Picking.** Picking a starter puts its name in the name field unless one was typed, and shows
  its looks in the foot (The looks, above). A search or a category that hides the picked card
  goes back to the first blank card.
- **Keys.** The cards are a listbox and one stop for the Tab key. The arrows, Home and End move
  the pick and bring it into view, and Enter creates. Enter or the down arrow in the search goes
  to the cards, to the first match. The band shows the arrow keys (`KeyHints`, a row of key caps
  with a word each), the search shows its `/` and the create button its Enter.
- **Empty.** A search with no match and a list that did not load each have their `EmptySlot`,
  and the two blank cards stay above both. A card whose preview did not load says so in its well.

The other screens: one email, one received email, one log, one domain and one audience as pages,
and three studios (`Studio`, above): one automation, drawn as a flow that can be edited, one
template and one broadcast that is still a draft. Opening or creating one of those goes into its
studio, and the way back leads to its list. An inbox is a page with tabs (threads, drafts, agent,
labels and settings), and a thread and a draft are pages under it: a thread shows its emails one under
the other, the newest and the unread ones open, with the labels, the member and the notes beside them, and the answer is
written at the foot of it (`docs/dashboard.md`, Inboxes, The screens). Received and Suppressed open
from the kind filter of Emails, Events is a tab of Automations, and Contacts, Topics and Properties are tabs of Audiences.
Then metrics (a domain filter, an event filter and the shared time filter, with every figure, line and
table following them), with a second view under `PageTabs`, Statistics (`?tab=statistics`:
each recipient once, by where it stands now, as tiles, one chart and three `RankedBars`, with a sender, a
recipient, a tag and the points as filters, `docs/dashboard.md`, Statistics), and settings,
whose pages are in the sidebar and are chosen by `?tab=` (usage, billing, team, security, integrations, unsubscribe page,
import, documents and general, one file per tab, registered in
`constants/dashboard-settings-tabs.ts`). On a server of one's own, billing and documents give way
to the server's own settings (`DASHBOARD_SETTINGS_CLOUD_TABS`). Until 2027-01-01 they were tabs of one
page. The owner asked for them in the sidebar with a Back item, so that a page can have tabs of its own:
Usage has Limits and Sending, Billing has Plan and Payment and invoices, Team has Members and Roles,
Integrations has Send and receive, Developers and agents, and Connections, and a server's page has
Sending, Limits and Sign-ups. The tab is `view` in the address, and the first one is not written. The rest
are one page each. Every page draws itself in `DashboardSettingsPage`, which takes its title, its line and
its tabs from that registry, and the docs' pictures draw the same frame (`DocsSceneSettingsPage`). Documents is a list of the site's
legal and security pages, each with a link that opens it and its Markdown twin to download.

Around every screen: the sidebar with the logo, the theme icon, the workspace switcher, the
search, the plan card and the account menu (profile, docs, status and sign
out), and a bar at the foot of the window with "Ask anything" (which opens the ask panel, `mod+j`).

The API reference is generated, not written by hand. The panel asks the API for its own list of
methods (`methods.list`), `constants/dashboard-api.ts` says which namespaces belong to which page,
`lib/dashboard-api.ts` turns a method into an action (the route, the call and its sample values)
and `lib/design-system-api.ts` prints each one for agents, the command line, cURL and Node.js.
The Python, Ruby, Go, PHP, Java, .NET and Rust tabs show the example the docs print for that method
(`dashboardApiExamples` in `lib/dashboard-api-docs.ts`). A method added to the API shows
up in the panel with no change here. The SDKs and MCP tabs list only the methods that surface
has (no SDK call for a method only a signed-in person may call, no command or tool for a method
that is not a tool), and the MCP snippet is the `name` and `arguments` of a `tools/call`. The
Agents and cURL forms are real: they name the MCP endpoint and the API address of the running
app. The package, the class, the command and the environment variables of the other forms come
from `PRODUCT_CONFIG` (`apps/api/src/constants/product-config.ts`), which the
`DESIGN_SYSTEM_API_*` constants read: the SDK is on npm as `@open-send/sdk` and the command line
as `@open-send/cli`. The catalog keeps one written sample (`DESIGN_SYSTEM_API_RESOURCES`)
so the reference component can be shown without an API.

New screens are added as new routes built on the shell.

## The email editor

A template or a broadcast built from blocks is edited in the Design tab of its studio. Both
studios draw it with one component, `DashboardDesignEditor`
(`components/dashboard/dashboard-design-editor.tsx`), and neither holds a copy of it. It is three
panes in one container grid (`DASHBOARD_DESIGN_LAYOUT_CLASS`): the rail, the stage and the
inspector. Below 48rem of container width only the stage is shown, with a line that says to widen
the window. The catalog shows the parts on their own on its page `/email-editor`.

- **The shared frame.** `DashboardDesignEditor` is the tabs (`PageTabs`, with two switches
  beside them while Design is open: light or dark, and desktop or phone) and everything in the
  Design tab: the rail, the subject field over the canvas, the inspector, the note for a narrow
  window and the render hook. It also sets `DashboardDesignImageHostingContext`, which tells the
  inspector that it sits in the dashboard and may ask the API about images. Leaving the Design
  tab saves first, so the other tabs show what is stored. A studio passes what is its own: the
  tab items (every one has an icon), the subject and its placeholder, the names the inspector
  offers as variables with the heading of that menu, the content of the Preview tab, and the
  fields of the third tab, which the frame puts in one card that submits on Enter.
  `dashboard-template-design.tsx` passes the template's variables, its preview with the defaults
  and Settings (From, Reply to, Alias). `dashboard-broadcast-design.tsx` passes the names a
  broadcast fills for each contact, the preview filled with the sample contact and Details
  (Audience, Topic, From, Reply to). A third thing built from blocks gets its own small file like
  these two, never a copy of the frame.
- **The bar of a studio** shares its parts the same way: `DashboardDesignUndo` is undo and redo
  with their keys, shown while a design is open, and `DashboardDesignConvertItem` with
  `DashboardDesignConvertDialog` is the menu item and the question for "Turn into HTML" and
  "Design with blocks". The second is also a button in the bar while the thing is written as
  HTML, because blocks are the main way to build and nobody should have to find it in a menu.
  The words that differ between a template and a broadcast are a `DashboardDesignConvertCopy`.
- **A template with nothing in it** opens on `DashboardTemplateStart`: the gallery below drawn
  inside the studio's frame, with a title, the search, the categories, the cards and a foot that
  holds the keys, the look and one button. The toolbar and the cards are
  `DashboardStarterBrowser`, which the dialog draws too, so there is one gallery in two frames.
  `useDashboardStarterGallery` takes `named: false` here: the template has its name already.

- **The model** is the API's: a `DashboardDesign` of `DashboardDesignBlock`s whose kinds are the
  React Email components (`@repo/api/types/interfaces/dashboard-design`,
  `@repo/api/constants/dashboard-design`). The panes never invent a field, a kind or a style
  property: which fields a kind has is `DASHBOARD_DESIGN_KIND_FIELDS`, and the allowed style
  properties and their value patterns are `DASHBOARD_DESIGN_STYLE_PROPERTIES`. A value that the
  server would refuse stays in its field, marked, and is not written into the design.
- **One place for each rule.** `lib/dashboard-design.ts` holds every change to a design (new
  block, update, remove, duplicate, move among siblings, `designPlanAction`) and the two checks
  the server also makes: `designFits(parent, kind)` (a Row takes Columns only, a Column sits in a
  Row only, and only Section, Row, Column and Container take children) and `designIsLegal(body)`
  (those, 500 blocks and 8 levels). The canvas and the layers call them before they change
  anything. Never write that rule again in a component. The label and the icon of a kind are
  `DASHBOARD_DESIGN_KIND_DETAILS` (`constants/dashboard-design-panels.tsx`), used by the palette,
  the layers, the inspector and the canvas toolbar.
- **The canvas** (`DashboardDesignCanvas`) paints the HTML `templates.render` answers, with its
  marks (`data-block` on each block, `data-variable` around each variable in text, `data-page` on
  the page wrapper), into a shadow root, so the app's styles and the email's never meet. It owns
  that DOM: React renders nothing into it. The HTML is parsed and made inert first (scripts,
  frames, event handlers and `javascript:` addresses are dropped), because Markdown lets raw HTML
  through. A click selects, the selected block gets an outline in the foreground colour and a
  small bar (drag handle, kind, a menu of actions with their keys), a double click or Enter edits
  its text in place as plain text (mod+Enter or leaving commits, Escape cancels), and a variable
  is one unit while editing. Dragging lands by parent and position, not by a flat index, and a
  drop that would break a rule goes to the nearest legal place or is refused with a line that
  says why. `width` and `scheme` choose the view (The views, below).
- **The fence around the canvas.** Custom code is stored and compiled exactly as it was written,
  and one member's code is painted in another member's session, so the canvas is the only fence.
  It has three parts. `lib/dashboard-design-canvas-inert.ts` cleans the parsed document: it drops
  `script`, frames, `object`, `embed`, `link`, `meta`, `base`, `foreignObject` and the SVG
  animations that aim at `href`, every `on*` attribute, `srcdoc`, `ping`, `contenteditable`,
  `autofocus`, the attributes that open something over the page without a script (`popover`,
  `popovertarget`, `command`, `commandfor`, `interestfor`) and every `javascript:`, `vbscript:`
  or non-image `data:` address in a URL attribute or a `srcset`, and it turns each `form` into a
  `div`. Before it reads anything it takes away what can stand in the place of the document's own
  functions (`designCanvasUnnamed`, since 2026-12-23): a form with a field called `attributes` or an
  image called `body` answers for the property of that name, so a cleaner that asked the element was
  told whatever the email wanted. `lib/dashboard-design-canvas-css.ts` reads every style sheet of the
  email with the
  browser's own CSS parser and writes it out again without `@import`, without `@font-face` and
  without any rule that names `:host`, `:scope`, `::slotted` or `::part`, the selectors that
  reach the element the canvas hangs on. A rule that holds others is written only when what stands
  before its brackets is a plain condition (`DASHBOARD_DESIGN_CANVAS_GROUP_PRELUDE`), and what comes
  out is read again until reading it changes nothing (four times at most, and otherwise the sheet is
  left out), because a browser can write a rule in a way that the next reading takes for another
  one. A font is still loaded, from a sheet in the document,
  but never under a family name the app itself uses. And the host element has `contain: paint`:
  every `position: fixed` or oversized box inside is measured against it and cut by it. That
  rule is on the host on purpose, because the email's CSS can restyle anything inside the shadow
  root and nothing outside it.
- **A custom code block on the canvas.** Its wrapper carries `data-block` and `data-raw`. A tag
  left open in the code would take the blocks after it with it, so the canvas cuts the code out
  of the compiled HTML before parsing it and parses each block's code on its own, from the design
  that HTML was made from (`render.body`, the `drawn` prop). Inside a wrapper the editor's marks
  (`data-block`, `data-variable`, `data-page`, `data-raw`, `data-canvas-*`) are taken off, every
  child is `inert` and whatever could take focus gets `tabindex="-1"`. So a click anywhere
  selects the block, and nothing inside is edited, focused, followed or submitted. An image in
  custom code that does not load becomes a transparent pixel of the same size, not the stand-in
  a block image gets.
- **The views.** The switches of the frame pass `width` and `scheme`. Inside the dashboard the
  email's style sheets never meet a phone or a dark system, so the same CSS pass rewrites them.
  Width queries (`min-width` and `max-width`, also with `device-`, with or without
  `only screen and`) become container queries against `[data-canvas-device]`, the box the paper
  sits in, which is as wide as a phone in the phone view. In the desktop view that box is never
  narrower than 640px: a narrower pane scales it down with `zoom`
  (`use-dashboard-design-canvas-fit.ts`), so phone rules do not fire because a window is small.
  `prefers-color-scheme` goes through `schemedEmailCss` (`@repo/ui/lib/email-body-frame`), which
  turns the scheme being shown on and the other one off, whatever the dashboard's theme or the
  system says. The paper itself goes dark only when the email declares a dark scheme or paints
  no colours of its own, the rule the Preview board follows. Other media queries are left alone.
  A block that is hidden in the view being shown (`only`) keeps its row in Layers, with a small
  device icon, and selecting it puts a line under the canvas that says where it shows.
- **The rail** (`DashboardDesignRail`) has two tabs. Blocks is the palette: single blocks, column
  pieces (there is no bare Row or Column to add: "Two columns" and "Three columns" add a Row with
  its Columns, with `stack: true`, and Layout has a spacer too) and ready pieces: a hero, an
  image beside text, a quote, a callout, a button row that stacks on a phone and a footer with
  the unsubscribe link. Custom code is a block under More. A click
  adds after the selection, a drag hands the block to the canvas through
  `lib/dashboard-design-drag.ts`. Layers is the tree of the email, with reorder by drag under the
  same rules.
- **The inspector** (`DashboardDesignInspector`) shows the selected block: a breadcrumb up through
  its parents, its own fields, then typography, spacing, size, background and border, then three
  sections that stay closed until they hold a value or are opened, then its actions. Phone has
  "Show on" (all devices, desktop only, phone only) and, for a Row, "Stack columns on a phone".
  Dark mode has the text, background and border colour for dark, with the light value as the
  placeholder. Advanced has the class names, checked against the API's pattern, with `r-` kept
  for the email's own rules. The per-block phone overrides (`phone`) are in the model and have
  no controls yet. With nothing selected it shows the page: preview text, width, padding,
  background, the base type, web fonts, the page's dark background and text colour, and Custom
  CSS. A custom code block has a Code section: `DashboardDesignCodeField` is the `CodeEditor`
  with the variable menu and a button that opens `DashboardDesignCodeDialog`, the code beside a
  live preview in a sandboxed `EmailBodyFrame` (mod+Enter applies, Escape leaves it as it was).
  Custom CSS uses the same field and dialog, and its preview is the whole email with the CSS
  being typed. Text over its limit, and CSS with a word the API bans, stays in the field with
  the reason and is not written into the design. When the server refuses a design, the line
  under the canvas shows its message. A text field offers the variables the studio passes in (a template's own names,
  or the names a broadcast fills for each contact), under a heading that
  `DashboardDesignVariablesHeadingContext` carries; an address takes a variable only
  as its whole value, and says so. An image is added by its address or uploaded from the
  computer. Under the address the inspector shows the image and says which host serves it, or
  that no image shows there (`lib/dashboard-design-image.ts`,
  `dashboard-design-image-source.tsx`). The picture it shows is never the address of someone
  else: it is our file, the copy of the address once there is one, or a grey box until then
  (`designOwnFile`, below). A new image has an empty address and a line that says what to paste.
  Inside a studio four more parts follow (`docs/dashboard.md`, Image hosting):
  - `DashboardDesignImageCopy` says what happens to the image: "Copying this image", "Copied.
    Emails link our copy." or "Not copied." with the reason, "Emails leave it out until it is
    copied." and Try again. `use-dashboard-design-image.ts` asks `images.add` once for an
    address, once it has stood still, and answers the address of the copy as well as its state.
    It follows the image after that, so a copy removed in the dialog reads "Its copy was
    removed." and is not made again by itself. An `http` address is told that only `https` is
    copied.
  - `DashboardDesignImageLibrary` is "Your images": the ready images of the workspace as
    thumbnails (`DashboardDesignImageThumbs`, the one component for a row of image buttons). A
    click puts the address of one into the block. Empty, it is an `EmptySlot` with an icon.
  - "Manage images" opens `DashboardImagesDialog`: a `DataTable` of every image with its status,
    size and host, a search, paging, "Try again" on one that failed and "Remove" behind
    `DashboardRemoveDialog`. Its header and body are one `FileDropZone`, so one file or several
    dropped anywhere on it are uploaded, under the same dashed overlay, and its Upload button
    opens an `ImagePicker` given `onFiles`, which picks several at once. The dialog sits inside
    the image part in the React tree, so its drag events reach the image part's `FileDropZone`
    through the portal. A `FileDropZone` therefore takes only a drop that lands on its own area
    and that no zone inside it took (`answersFileDrag` and `dropLandsInside` in
    `lib/file-drop-zone.ts`), and refuses the rest, with the no-drop cursor. A disabled zone
    refuses a drop the same way, so the browser never opens the file in its place.
  - Upload sits beside Manage images, above "Your images". It is a real button that opens a
    hidden, labelled file input (`ImagePicker`), and the whole image part is a `FileDropZone`,
    so a file dropped on it is taken too, under a dashed overlay that names the kinds (SVG
    among them) and says a picture over 5 MB is made smaller. `use-dashboard-image-upload.ts`
    checks the file first (`preflightImageFile` with the `DESIGN_IMAGE` kind, which has no crop
    and takes PNG, JPEG, WebP, GIF and SVG), fits it (`fitImageFile` in
    `packages/ui/lib/image-fit.ts`: an SVG is drawn on a canvas and becomes a PNG, a picture over
    the limit is scaled down until it fits, both described in `docs/dashboard.md`, Image
    hosting), calls `images.upload` and puts the address of the file into the block. The line
    under the image reads "Uploading this image", then "Uploaded. Emails link this file." (on a
    local API: only this computer can open it), or "Not uploaded." with the reason, which is a
    toast as well (`DashboardDesignImageNote` is the one line all these states use). A file that
    was fitted gets a toast that says so ("Image made smaller", "SVG uploaded as a PNG"). An
    uploaded file is named by its file name in "Your images", and the Images dialog has its own
    Upload button and shows its status as Uploaded. The hook takes a list of files and sends
    them one after the other; with `announce` (the dialog) one toast sums them up.
  While storage is not connected none of these is drawn: the inspector says nothing about
  copies and offers the other images of the email that are ours ("Used in this email"). The
  catalog shows the inspector without the context, so it draws no part that needs the API, and
  shows only our own files.
  Web fonts sit in the "Web fonts" section of the page inspector (`dashboard-design-fonts.tsx`),
  which adds one in three ways: one of the fonts we host, picked from a select
  (`dashboard-design-font-hosted.tsx`, from `DASHBOARD_HOSTED_FONTS`, with its range of weights),
  a font file uploaded with Upload a file beside the address (`dashboard-design-font-upload.tsx`
  and `use-dashboard-font-upload.ts`, which calls `images.upload` and fills in the address and,
  when it is empty, a name from the file), or an address of the person's own, which is copied.
  Each listed font says what it is (`dashboard-design-font-state.tsx`): "Hosted by us",
  "Uploaded", or the state of its copy, from the same `use-dashboard-design-image.ts` the images
  use. The upload and the states are drawn only inside a studio, since they call the API. The
  font select lists the fonts above the email-safe stacks through `DashboardDesignFontsContext`,
  and the canvas copies the `@font-face` rules of the compiled HTML into the document, because a
  browser ignores them inside a shadow root.
  The canvas loads nothing of someone else (`lib/dashboard-design-canvas-own.ts`, since
  2026-12-12). `designOwnFile` keeps an address only when it is a copy of ours (`/v1/files/` on
  the API's own address, `BACKEND_URL`), a font we host (`/fonts/` on the app's own address) or
  inline (`data:` or `blob:`). The render the canvas paints already carries the copies
  (`templates.render` swaps them in), and in what is left an image of someone else is drawn as
  the grey box a new image has, a `url(...)` in a `style` attribute or a sheet becomes `none`, a
  `background`, a `poster`, a `src` that is not an image and a `srcset` with such a part are taken
  off, and an `@font-face` rule that names such a file is not loaded. Since 2026-12-23 the CSS is
  read token by token, as a browser reads it, and not searched for `url(` alone: a name written with
  escapes, an `image-set(...)`, a comment in the middle and an address in the paint attributes of an
  SVG (`fill`, `mask`, `filter` and the like) are seen too. A declaration or a sheet that loads in a
  way this reading does not know is left out whole, so what is new in CSS loads nothing until it is
  added here (`DASHBOARD_DESIGN_CANVAS_CSS_TOKEN` and its neighbours). `test/design-canvas.test.ts`
  in `apps/api` holds it.
- **The preview** (`DashboardPreviewPane`) is a board, `EmailPreviewBoard`
  (`packages/ui/components/email-preview-board.tsx`): the same message in four frames side by
  side, desktop light, desktop dark, phone light and phone dark, each under its name. A frame is
  680px or 390px wide, so the email's own `max-width` rules apply by themselves. In a pane
  narrower than a desktop frame the frames are drawn smaller together (CSS `zoom`, never below
  three quarters), so one fits with the edge of the next in view. The email inside still measures
  680px or 390px. The row is a
  horizontal `ScrollFade`, and inside it the frames scroll up and down together while their
  names stay. The frames area takes the focus, and the arrow keys scroll it both ways. The two
  switches in the title row of the pane, device and theme, bring a frame into view, and they
  follow the row when it is scrolled by hand: the frame nearest the left edge is the chosen one.
  Dark is made before the email is framed (`lockedEmailDocument(html, scheme)` in
  `lib/email-body-frame.ts`): every `(prefers-color-scheme: dark)` in a `<style>` or a `media`
  attribute becomes a feature that is always true and every `(prefers-color-scheme: light)` one
  that never is, and the reverse for a light frame, so no frame follows the system. The default
  colours go dark only when the email declares `color-scheme` with dark or sets no colour of its
  own. An email with its own colours and no dark rules looks the same in both, and a line under
  the board says that some mail apps darken more. A sheet takes the colours
  of its scheme, whatever the theme of the dashboard. With nothing written the board is one
  `EmptySlot`, and the catalog draws it with a sample that has dark rules and phone rules.
- **State** is two hooks. `use-dashboard-design-editor.ts` holds the selection and the undo
  history of the design (a `revision` that the canvas repaints on, and that the inspector's typed
  drafts reset on through `FieldDraftReset`). It is given the design the draft holds, so a design
  that arrives from outside (the assistant, a restored version) becomes a step of the same
  history, and a design that goes away (the template became HTML) empties it. `use-dashboard-design-render.ts` asks the server for
  the HTML a moment after the last change and keeps the previous one meanwhile. A studio gets the
  first one through `use-dashboard-studio-design.ts`, which reads and writes the `design` of the
  draft its autosave holds.
- **A new kind of block** is added in the API first (the kind, its fields, the schema and the
  compile), then in `DASHBOARD_DESIGN_KIND_DETAILS` and the palette. Nothing else needs to know.

## IDs

An ID is shown in a field of its own that nobody can type in, with its copy button inside:
`<CopyField variant="field" name value />`. It is the look of a text input, greyed, and it takes
no focus: the copy button is what a keyboard reaches. The whole field is that button's label, so a
click anywhere on it copies, with the pointer cursor, no text caret and the button's check
mark (the owner's request of 2026-12-12, "readonly inputs should have the cursor click"). In a
list of facts it is `field: true` on
the item of a `PropertyList`, which draws the same field. The owner set this as a rule on
2026-12-10 ("ids everywhere, this is a rule"): the workspace's ID in the General settings, and
the IDs of an email, a received email, a broadcast, a log, a request, a run, a step and a
contact. The address a person signs in with is shown the same way on the profile page, because
it cannot be changed either. A new screen that names an ID uses the field, never bare text. A
column of a table is the one place an ID stays text, with the copy button the row shows on
hover: that reading was not the owner's words.

## Pictures

A person and a workspace each have a picture, and one pair of components sets both:

- `PictureField` (`components/picture-field.tsx`) draws the picture, or the drawn avatar while
  there is none, beside a button that chooses a file and one that removes the picture. `kind` is
  `IMAGE_UPLOAD_KINDS.USER_AVATAR` for a person (round) or `BRAND_MARK` for a workspace (a
  rounded square, with `square`). It checks the file (`preflightImageFile`: a PNG, JPEG, WebP or
  GIF of at most 100 MB), asks the crop dialog for a cut, and hands the result to `onPicked`.
  It makes no request: the screen uploads what it is given.
- `ImageCropDialog` (`components/image-crop-dialog.tsx`, with its parts in the folder of the same
  name) opens when `requestImageCrop` is called. `ImageCropHost` stands for it, mounted once in
  `DashboardLayout`. A `PictureField` fetches the dialog's code as soon as it is on the page, and when
  that code cannot be had, a toast says so and the picture stays as it was. The
  image is dragged, zoomed with the wheel, a pinch, the slider or plus and minus, and moved with
  the arrow keys, inside a frame of the kind's shape. Enter saves. The dialog, its hooks and its
  maths (`lib/image-crop-view.ts`) come from the platform's own product, where the owner pointed
  ("like in ../nextmail"), cut down to the framed crop this product uses.
- What comes out is always a WebP file of at most 256 by 256 pixels (`IMAGE_UPLOAD_PRESETS`),
  written at the first quality of `IMAGE_CROP_WEBP_QUALITIES` that fits the preset's size
  (`lib/image-crop-render.ts`, `lib/image-webp.ts`). The browser writes it from a canvas. Where
  a browser gives back another format when asked for WebP, as Safari does, the encoder of
  `@jsquash/webp` is loaded for that one picture (`lib/image-webp-codec.ts`), and nowhere else.
- Every picture of a person or a workspace is a file of ours, served from `/v1/files/`: an upload
  is stored there, and a picture Google or GitHub hands over at sign-in is copied there, never
  linked where it is (`docs/dashboard.md`, More workspaces, and a workspace's name and picture).
  So `PictureField`, `EntityAvatar` and the user menu only ever draw an address of ours, or the
  drawn avatar.

## Words on a page

Two limits, counted in words, hold on every screen:

- The description under a page title is seven words at most. "Every message this workspace has
  sent." A page always has one, an empty page included.
- An empty state is five words at most, for its title and for its line. "No domains yet" and
  "Verify a domain to send."

## Menus and dialogs

Every control that takes input (a field, a select, a filter, a search) has the same hairline,
`--input`, and no shadow, so two of them side by side match. A block of code is one surface with
its caption on a hairline.

Dropdown menus, context menus, selects, popovers, the command menu and dialogs share one floating
surface: the popover colour of the theme (in the dark the same near-black as a card), a hairline
and the overlay shadow. A dialog is that one surface with a title, the body and a band of actions
at the foot, and its close button is a plain cross (Esc still closes it). All of it comes from the
tokens and the `ds:` variant, so a menu or a dialog needs no classes of its own to match.
`ConfirmDestructive` is the dialog that asks before something is removed, with its button in the
destructive look. `actionDemo` puts a `data-demo` on that button, so a walkthrough of the docs can
ring it (`docs/dashboard.md`, The docs, Walkthroughs).

A menu gives the focus back to the button that opened it, unless what was chosen has taken it by
then (`nothingHasFocus`, `lib/nothing-has-focus.ts`). So Reply in the menu of an email leaves the
cursor in the answer, whether the composer was there at once or had to load first.

Whatever can be deleted, cancelled or revoked is reached the same way on every screen, which the
owner asked for on 2026-12-16 after he looked for the three dots to delete a domain and found
none. A list has three dots on each row (`DashboardRowMenu`, a column from
`dashboardActionsColumn`), and a page of its own has three dots in its header (`MoreMenu header`,
or the extra `danger` item of `DashboardExportMenu`, set apart by a line). The item is last and in
the destructive look, and it opens the dialog that asks first (`DashboardRemoveDialog`, or
`ConfirmDestructive` on the team page). A row with nothing to do has no three dots, as a sent
email has nothing to cancel, and a page may keep a Danger zone at its foot as well. The list and
the page share one hook for the action, its toasts and what it refreshes
(`use-dashboard-domain-actions.ts`, `use-dashboard-email-cancel.ts`,
`use-dashboard-received-remove.ts`, `use-dashboard-run-cancel.ts`,
`use-dashboard-audience-remove.ts`, `use-dashboard-thread-remove.ts`), so the two never drift apart. Cancelling an import, forgetting
a chat of the assistant and revoking an invitation ask first too.

Three things on the public site open over a page and do not use that soft surface: the menus of
the header, the prompt card of the hero and, since 2026-12-22, the hero's Self-host panel. Until
2026-12-05 the first two did, with a large radius and a blurred shadow, and the owner said of both
that they did not match ("the dropdown somehow don't match the theme"). On a page made of hairline
cells, tags and stickers, a soft bubble is the one thing from somewhere else. They take the edge
of a tag and a sticker instead:

- `EDGE_SURFACE_CLASS` (`constants/tones.ts`) is that edge: the card colour, a two pixel border
  and a hard shadow, both in the edge colour of the tone, and no blur. `Sticker` is drawn with
  it, `NavigationMenu` frames its panel with it, and `PopoverContent` takes it with
  `surface={POPOVER_SURFACES.EDGE}`. The default, `SOFT`, is the surface above.
- Inside such a panel there are no cards and no rounded rows. It is cells divided by hairlines.
  The name of a group is a stamp (`STRIP_LABEL_CLASS`) on a line of its own, a row lights up
  from edge to edge, and its icon tile turns solid under the pointer (`ListItemContent`). What
  used to be a card beside the links is a cell whose head is a dot ground that holds a solid
  tile (`ToneTile`), with the words on plain ground under it. A column of a menu can be such cells
  alone (a group of the kind `CARDS`). One cell that fills its whole column has blue pixels rising at
  the foot of its dot ground (`HomepageNavCard tall`), as Our cloud has in the Self-host menu: with
  the dots alone the tall cell looked unfinished.
- A small badge beside a link says one of three things: Soon, New or Default. It is
  `HomepageLinkBadge` in the phone menu, the footer, the grids of pages and the tag of a page, and the
  `badge` of a `ListItem` in the header's menus, with the same words (`HOMEPAGE_LINK_NOTE_LABELS`).
  Never write such a badge by hand: what a link says of itself is its `note`
  (`docs/dashboard.md`, The pages behind the menus).
- A panel that hangs from something inside a toned section takes that section's `data-tone`, so
  its edge is the edge of the tag beside it. The hero's prompt card is blue for that reason. The
  header is in no section, so its menus are neutral.
- A panel that is taller than the room under its button would open upwards and cover what stands
  above it, in a hero the headline. `useMenuBelow` (`packages/ui/hooks/use-menu-below.ts`) keeps it
  under the button: it takes a ref to the button, and what it returns is spread on the
  `PopoverContent` or the `DropdownMenuContent`. The panel still moves sideways to stay in a narrow window, and the page scrolls
  by what does not fit, again when the panel grows, and at once instead of smoothly when motion is
  off. The panel sets its own largest height, with a scroll inside, for a window that cannot hold
  all of it. The two buttons of the homepage's hero use it, Get started and Self-host.
- The dashboard does not use it. Its menus, selects and popovers stay soft.
- Three more things take the edge. A `TooltipContent` with
  `variant={TOOLTIP_LOOKS.EDGE}` is a small card with no arrow, for a state worth a sentence:
  the footer's status opens one. A `DropdownMenuContent` with `EDGE_MENU_CLASS`, and
  `EDGE_MENU_ITEM_CLASS` on its items, is a menu of square rows divided by hairlines: the menu
  behind Copy page in the docs is one. Give either a `data-tone`, since both are drawn outside
  the page's own tone. `FilterSelect` takes `edge` for the same look, with its
  heading as a stamp (`MenuSectionHeading edge`, `MENU_SECTION_TONES.STAMP`): the changelog's
  area filter is one. The dashboard's filters keep the soft menu.

## The logo

`ProductLogo` and `ProductMark` (`packages/ui/components`) draw the logo and its mark from the
paths in `packages/ui/constants/product-logo.ts`. The logo is the owner's own drawing, given on
2026-12-05 with the product's name: a mark and the name in lowercase letters. It is the only
form of the logo, so the name is never set in capitals beside the mark. The letters take the
text colour. The mark is the blue tone (`fill-tone` under `data-tone="blue"`), so it is the same
blue as every blue thing on the site and the lighter one in the dark theme. `mono` draws the
mark in the text colour too, for a mark inside a filled tile or a logo set in muted text. The
tab icon is the mark in `PRODUCT_MARK_COLOR`, since a tab icon cannot read the page's tokens.
After a change to the paths, `bun run brand:assets` in `apps/web` draws the tab and app icons and
`brand/logo.png` and `brand/logo-dark.png` into `apps/web/public`, and the dashboard's build
copies them (`packages/app/scripts/shared-public.ts`). `.github/logo.svg`, the mark the README
shows, is written by no script and follows `PRODUCT_MARK_PATH` by hand.
The dashboard's sidebar, the site's header and footer, the docs bar, the sign-in page and the
catalog show it (`docs/dashboard.md`, The homepage). On the site it carries a second line, "by"
and the platform's logo. `AppLogo` draws that logo: the platform's mark in its own red and its
name as outlines in the text colour. The outlines are one path in
`apps/api/src/constants/app-logo.ts` (`APP_LOGO_NAME_PATH`), worked out on 2026-12-05 from the
glyph table of the platform's own repository, which is how that repository draws its logo
files. So the logo needs no font, and it changes only when that path is made again.
`AppMark` and `AppLogo` only ever draw the platform: their paths are in `app-logo.ts` and their
name in `APP_CONFIG` (`apps/api/src/constants/app-config.ts`), which holds the platform's
identity alone. The product's name is in `PRODUCT_CONFIG` (AGENTS.md, rule 13).

`ThemeSwitch` holds all three of its icons in the page and CSS shows one, by
`data-theme-choice` on the root, which the pre-paint script sets from the stored choice. A page
made at build time therefore shows the right icon from its first frame, where the old control
swapped it when the browser took over. `PixelGlyphs` draws digits as squares (`PIXEL_GLYPHS`,
five by seven), a few of them at a lighter strength and a few blinking: the code on the
not-found, error and offline pages, and the version on the changelog. A dot is one column wide
(`PIXEL_GLYPH_WIDTHS`). The blinking stops with reduced motion or with animations off.

The mark of another company is never drawn by hand. `LanguageMark` draws one from the paths and
colours of the icon set, in that company's colour.

**A page carries the logos it draws.** Until 2026-12-23 one table held every mark, about 90 KB, and any
page with one logo brought all of them. The table is now in files by the place that draws them, in
`packages/ui/constants`:

| File | Marks |
| --- | --- |
| `brands.ts` | The few that stand on every page of the site: ours, GitHub, X, LinkedIn, MCP and the assistants of the AI menu |
| `brands-languages.ts` | The languages and cURL |
| `brands-companies.ts` | Docker, React, Resend and the places a post is shared to |
| `brands-senders.ts` | The other email services, of the pricing table and `/migrate/<service>` |
| `brands-stack.ts` | What a server of one's own runs on, and what we are built with |
| `brands-rest.ts` | Package managers, frameworks and tools, which only the docs and the catalog name |
| `brands-dns-registrars.ts` | The registrars and web hosts that have a DNS guide |
| `brands-dns-clouds.ts` | The clouds and DNS services that have one |
| `brands-all.ts` | All of them. Only `LanguageMarkLate` reads it |

A component that knows its logos passes the table it needs (`<LanguageMark language="go"
brands={BRANDS_LANGUAGES} />`), and they are there in the first picture of the page. A name that is in
neither that table nor `brands.ts` is looked up in all of them, whose file is fetched then: an empty
square of the same size stands there until it arrives. So a new logo goes in the file of its place, and
a logo above the fold is always handed over.

Facebook's, Reddit's, WhatsApp's and Hacker News's (the set's Y Combinator mark, which is the one that
site shows) are there since 2026-12-22, for the share links of a blog post.
A mark the icon set does not carry is kept from its owner's own file in
`constants/brand-art.ts` (`brand-art-senders.ts` and `brand-art-rest.ts` for the marks of those two
files), as the owner asked on 2026-12-17 for the logos that were missing
in the pricing table and in the AI menu. Thirteen are there: send.io's (`icon.svg` of its site, an
orange square and a dark glyph), Postmark's (its `logo-stamp-simple.svg`, a yellow stamp and
a black letter), Bolt's (the glyph of its `favicon.svg`, without the tile), OpenAI's (the
knot of its `favicon.svg`, for Codex and ChatGPT), Lovable's (the shape of its `favicon.svg`
with its four radial gradients, stop for stop), Grok's (the glyph of its own file, for Grok
Build), LinkedIn's (its "in" bug, from the file its brand site serves, without the two paths of
the registered sign), React Email's (the glyph and the thin line around it from the
`favicon.svg` of react.email, without the black tile), AWS Lambda's (an orange tile and a white
letter, `Arch_AWS-Lambda_48.svg` of AWS's own set of architecture icons), Customer.io's (the shape
and the two colours of its `favicon.svg`, on a square tile), Mailchimp's (the icon set's face, dark on
the yellow of the brand, because the face alone cannot be seen on a dark ground), Amazon's (the
drawing in the head of `aws.amazon.com/ses`, read on 2027-01-01, its letters in the text colour as on
that page and its smile orange, for Amazon SES) and SendGrid's. The letters of a mark with several
layers stay black or white where the text around them is grey (`BrandMark`).
SendGrid's is the one that is
rebuilt and not copied: its app serves the mark only as a picture, seven squares in four
blues on a grid of three by three, and the table holds those squares in those colours. A
`Brand` may carry a `viewBox` of its own, so a path stays as its file has it, `evenOdd` for a
shape with a hole, `stroke` for a line its file draws around the shape, and `layers`, each a path
with a colour or a radial gradient (`BrandGlow`).
`LanguageMark` draws the layers when a brand has them, and with `mono` the one path in the
text colour, for a colour band or a filled tile. Each copy gives its gradients ids of its own
(`useId`). To add one: fetch the company's own file, keep its paths as they are, and say in
this paragraph where it came from.

A mark also goes wherever an icon goes. On 2026-12-22 the owner looked at the changelog's row of
languages, drawn with icons that only hinted at them, and asked for the official logos in the
same one colour, "and similar everywhere". `BRAND_ICONS` (`constants/brand-icons.ts`),
`LANGUAGE_ICONS` (`constants/language-icons.ts`) and `COMPANY_ICONS` (`constants/company-icons.ts`) hold
them as icons like Phosphor's: `brandIcon(brands, name)` (`lib/brand-icon.ts`) makes one from an entry of
a table, so it takes the size and the text colour of its place, in a tab, a tile, a tag, a menu,
a button or a sticker. Each is fitted into a square, with a scale of its own where the shape asks
for it (`BRAND_ICON_SCALES`), so that Go's wide mark reads as large as Python's. `PRODUCT` is our
own mark, and `BRANDS` has it too, under the product's slug, for a place where it stands beside others,
such as the two sides of a move on `/migrate/<service>`. The rule: an icon that stands for one product
or one language is that mark, and one
that stands for a kind of thing stays a Phosphor icon, such as the terminal of the command line
and the machine of the server on the changelog, which have no company behind them. Amazon SES had a
plain envelope until 2027-01-01, when the owner decided to show Amazon's logo (`docs/dashboard.md`, The
pages behind the menus). Where a page
or a card is about the product itself, its mark is in its own colours instead: the `mark` of a `ToneTag`,
`IconTile brand` or a `LanguageMark`.

`ProviderMark` draws the mark on a sign-in button: Google's G is the company's own file, kept as
a data address in `constants/provider-marks.ts`, because its rules allow no redrawn and no
one-colour G, and GitHub's is the one-colour mark its rules ask for. The owner asked on
2026-12-05 for the two to be coloured, and GitHub's mark has no coloured form.

`OpenEmailMark` (`components/open-email-mark.tsx`) draws OpenEmail's mark from the file
OpenEmail's own site serves (`brand/mark.svg`): two paths, three gradients and one shaded
layer, kept as they are in `constants/open-email-mark.ts`. The owner asked on 2026-12-16 for
its logo wherever OpenEmail is shown. OpenEmail is his own project, and the icon set has no
mark for it. It is the one mark with a gradient: the gradient is the mark's own, and a flat
copy would be a redrawing, which the rule above forbids. The rule against gradients is about
our look, not about another product's mark. Every copy on a page gives its gradients ids of
its own (`useId`), so a hidden copy cannot blank the others. `mono` draws the two shapes in
the text colour, the one behind at a lower strength, for a filled tile where purple would not
show. The tag of `/providers/openemail` used it until 2026-12-22, when a tag got a grey tile for
a mark in its own colours. The catalog's brand page shows both forms.

## Switching it on

Every page is in the system: the root layouts of the site, the dashboard and the admin panel put
`data-design-system` on `<html>` from the server. A frame calls `useDesignSystemScope` only to set
the surface, `data-surface`: `site` by default, `app` for the dashboard, the catalog and the admin.

What is left is cleanup: move the `:root[data-design-system]` rules of `design-system.css` onto
`:root` and `.dark`, replace the defaults of the shape tokens with the system's values, delete
the attribute and the part of the hook that sets it, and strip the `ds:` prefix from every class
that has one, removing the class it overrode.
Call sites that hard-code a pill (`rounded-full` on a control) then need the same swap to
`rounded-control`, which is the bulk of the work.
