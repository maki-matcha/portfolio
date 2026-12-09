# UI standards (preset)

Default UI rules for every web project, first set on Eagle's Hotel. A project
can override any of them.

## Type
- Use one typeface across the whole site: headings, body, buttons, labels,
  prices and codes. Don't mix in a second monospace or display font.
- Body text and nav links are 16px, the web standard.
- On guest and customer pages, nothing readable goes below 12px. Small
  uppercase labels and badges may be 11px.
- On staff and admin screens, nothing goes below 10.5px.
- Use tabular numerals on body text so prices and dates line up.
- References and codes, such as booking IDs, never wrap across lines.

## Buttons
- Use one size everywhere: 40px tall on desktop, and 44px on touch screens or
  screens 860px wide or narrower.
- Every button level is the same height, so buttons side by side line up.
- The page's single main CTA (for example the hero "Book a room") may be
  larger: about 52px tall with 17px text.
- Button text is about 15px, bold.
- There are three levels of importance:
  - **Primary** (main action): solid brand colour with white text.
  - **Secondary** (the alternative): white background with a clear dark
    outline, not a faint grey border.
  - **Tertiary or quiet** (Back, Cancel): text only, in the brand colour,
    underlined on hover.
- On a coloured band, invert the colours but keep the order: primary is solid
  white, secondary has a white outline.

## Tap targets, mobile and tablet
- On touch screens, every link, button, tab, filter chip and select is at
  least 40px tall. That includes filters, range buttons, language toggles,
  staff bars and row actions.
- Rows of links inside cards become full 40px rows.
- No sideways scrolling at 360px, 375px or 768px wide.
- Check every page at phone (375px) and tablet (768px) widths before calling
  UI work done.
- When checking for sideways scroll, measure each element's box against the
  window, not `scrollWidth`. This matters if the page clips overflow (for
  example `overflow-x: clip` on `#root`), because content cut off at the
  right edge still passes a `scrollWidth` check.
- Give grid columns `minmax(0, 1fr)`, not plain `1fr`, so wide content such
  as thumbnail strips can't push the layout past the screen.

## Layout and spacing
- Header and nav contents line up with the page content column: the same max
  width and gutter as the sections and footer, not hugging the screen edges.
- Leave about 40px between nav links, and make each link a 40px target.
- The footer never sits flush against the section above it.
- Section spacing tightens on phones, for example 48px on desktop and 32px on
  phones.
- Width and gutter utility classes set side padding only (`padding-inline`).
  Never use a `padding` shorthand that wipes the vertical padding.

## Cards and lists
- Cards are flat, with no drop shadow, not even on hover. A border defines
  the edge. On hover the border can warm to the brand colour and the card can
  lift a couple of pixels.
- Information cards in the same group look the same (contact cards, for
  example): no gradient or tint on just one of them. Map frames and similar
  boxes follow the same flat style.
- A genuinely featured item, such as a signature room or plan, is the
  exception. It may keep a light tint, a badge and a primary button, and it
  goes first, top left, in its list.
- Ties in any sort order get a stable tie-breaker, so the order never
  shuffles.
- Tag and chip lists inside cards (amenities, features) are semi-bold (600)
  in a readable dark grey, not faint.

## Forms
- Every text input has a label and a realistic example placeholder, such as a
  local name ("Juan dela Cruz"), an email ("juan@example.com") or a phone
  number in the local format.

## Hero images
- Use a dark overlay strong enough for white text to read anywhere on the
  photo: roughly 25–35% over the whole image, deepening to about 75–80%
  behind the text.
- Add a soft text shadow as well.
