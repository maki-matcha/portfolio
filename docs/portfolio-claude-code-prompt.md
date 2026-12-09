# Claude Code prompt: rebuild my personal portfolio

> Paste everything below into Claude Code, opened in `C:\makiportfolio\portfolio`
> (my local clone of `maki-matcha/portfolio`).

---

## Role and goal

You are a senior front-end developer and visual designer. Rebuild my personal
portfolio website inside this existing repo (`maki-matcha/portfolio`). It should be
organized, classy and eye-catching: a **graphic, poster-like aesthetic** with a
**tri-color theme**, smooth animation and a clean layout.

The site has two jobs:
1. Show who I am and my real client work (case studies).
2. Show potential clients what I can build for *them*, through four fully built
   **demo sites** (e-commerce, appointment booking, coffee shop, restaurant ordering).

**Step 0: set up the reference files yourself.** Create the `redesign` branch first,
then copy these into the repo (create folders as needed):
| File | Copy from | Put at |
|---|---|---|
| UI standards | `C:\eagles\UI-STANDARDS.md` | `UI-STANDARDS.md` (repo root) |
| Layout reference | `docs/reference-design.png` (already in the repo; if it's missing, ask me for its path) | keep as is |
| My resume | Look in `C:\Users\<me>\Downloads` and `Documents` for a PDF or DOCX with "resume" or "CV" in the name. Show me what you found and confirm before copying. | `public/resume.pdf` |
| My portrait | Ask me for the file path. If I don't have one yet, use a placeholder and add a TODO. | `src/assets/me.jpg` |

Don't change or delete anything in `C:\eagles`. Copy only, never move.

**Step 0b: remove the background from my portrait, as accurately as possible.**
The hero places my photo in front of the giant "PORTFOLIO" word, so the cutout must
be clean: crisp shoulders and clothing, natural hair edges, no leftover background.
1. **Keep the original safe.** Copy it to `src/assets/original/me.jpg` and work on copies only.
2. **Tools.** Create a Python virtual environment in `.tools/venv` (add `.tools/` to
   `.gitignore`) and install `rembg[cpu,cli]` and `pymatting`. Tell me before downloading
   models, since they're a few hundred MB each. Never commit models or the venv.
3. **Try more than one model** and compare:
   - `birefnet-portrait` (trained for people; first choice)
   - `birefnet-general` (fallback for clothing and objects)
   - `isnet-general-use` (third option if both struggle)
   Run each with and without alpha matting (`-a`). If the soft edges look chewed, tune
   the erode size and foreground/background thresholds rather than accepting the first result.
4. **Fix edges.**
   - Remove color fringe or halo from the old background along the hair and shoulders
     using foreground color estimation (for example `pymatting`'s `estimate_foreground_ml`).
   - Fill any wrongly transparent holes inside the body (face, clothing).
   - Cut out real background gaps, such as the space between an arm and the body.
   - Keep hair wisps soft (partial alpha), not chopped into a hard outline.
5. **Show me previews before using it.** Save the best two results composited on
   ivory `#FFFCF6`, on electric blue `#2E5BFF` and on a checkerboard to
   `docs/cutout-previews/`, and tell me which you recommend and why. Wait for my pick.
6. **Export the chosen cutout.** Crop to the subject with a little padding, keep it
   at most about 1600px tall, and save `src/assets/me-cutout.webp` (transparent,
   quality about 90) plus `me-cutout.png` as a fallback. Use these in the hero.
7. **Be honest about the photo.** If my photo is too small, blurry, cropped at the
   head or shoulders, or has a busy background that keeps causing errors, tell me and
   describe the kind of photo that would work better (sharp, well lit, plain background
   with contrast to my hair and clothes, chest-up or waist-up).

**Before writing any code:**
1. Inspect the repo and tell me in a short summary what is there now (framework,
   folders, assets, deploy config such as `vercel.json`, `netlify.toml` or GitHub Pages).
2. Work only on the `redesign` branch. Don't delete images or files that could be
   reused without listing them and asking me first.
3. Read `UI-STANDARDS.md` (repo root) and `public/resume.pdf`, and look at
   `docs/reference-design.png`. Follow the UI standards everywhere unless this prompt
   lists a project override.
4. The reference image is a **layout and mood reference only**: match its structure,
   type scale and editorial feel, but use my light palette below, my own content and
   original copy. Don't reuse the reference's name, text or images.
5. Ask me any clarifying questions, then show me a plan (routes, components,
   content files) and wait for my OK.

---

## Tech stack

- **Vite + React + TypeScript** with **React Router**. If the existing repo is
  already Next.js, stop and ask me which way to go.
- **Chakra UI (current major version, `createSystem` / `defineConfig` API)** for
  components and theming: Button, Drawer, Dialog, Tabs, Menu, Tooltip, Toaster,
  form controls, Accordion.
- **Tailwind CSS (current major version)** for layout, spacing, grids, responsive
  utilities and one-off graphic shapes.
- **motion** (formerly Framer Motion, `motion/react`) for animation.
- **react-icons**: Lucide or Tabler sets for UI icons, **Simple Icons** (`react-icons/si`)
  for tech and social logos. Use one UI icon set consistently.
- **react-helmet-async** (or equivalent) for per-page title, description and Open Graph tags.

### Making Tailwind and Chakra work together
They both ship a CSS reset and both style elements, so set them up deliberately:
- Load **Tailwind without its preflight/base reset**; let Chakra's reset be the only one.
  Import only Tailwind's theme and utilities layers.
- Keep both inside CSS cascade layers so ordering is predictable.
- Define brand colors, font and radii **once** in `src/theme/tokens.ts`, then feed the same
  values into both the Chakra system (`createSystem`) and Tailwind's theme
  (`@theme` variables or config). No hex codes scattered in components.
- Rule of thumb: Chakra for interactive components and anything themed;
  Tailwind for layout and positioning. Don't restyle a Chakra component with a pile
  of Tailwind classes; use its recipe/variant instead.
- Verify there are no style conflicts (buttons, headings, lists, links) after setup.

---

## Brand and theme

### Palette (60 / 30 / 10)
| Role | Name | Hex | Use |
|---|---|---|---|
| Base (60%) | Ivory | `#FFFCF6` | Page backgrounds, cards (lighter than cream) |
| Primary (30%) | Electric blue | `#2E5BFF` | Giant "PORTFOLIO" word, primary buttons, links, numbers, quote panel |
| Accent (10%) | Sunset orange | `#FF8A3D` | Sparkles, script greeting (dark shade), badges, hover border |
| Text | Ink | `#0F1A3D` | All body text, outlines, secondary-button borders |

Generate 50–900 tint/shade scales for blue and orange in the token file.

**Contrast rules (checked):**
- White or ivory text on electric blue: about 5.1:1, OK for text and buttons.
- Ink on ivory: about 16.6:1. Ink on orange: about 7.3:1, so text on orange is always **ink**.
- Orange text on ivory is only about 2.3:1. **Never use `#FF8A3D` for text.** If orange text
  is needed, use a dark shade (around `#C2410C`, about 5.1:1 on ivory).

### Typography (matches the reference: three roles)
This overrides the UI standards' one-typeface rule, by my choice.
| Role | Font (Google Fonts) | Use |
|---|---|---|
| Display | **Anton** (or Bebas Neue) | Tall condensed uppercase: giant "PORTFOLIO" word, my name, section titles, big numbers (01, 3+) |
| Script | **Allura** (or Mrs Saint Delafield) | Only the "Hello, I'm" greeting and a signature of my first name. Nowhere else. |
| Body / UI | **Inter** | Body text 16px, nav, buttons (15px bold), labels, prices, codes; tabular numerals on |

- Self-host the fonts (`@fontsource/*`), preload the display font, `font-display: swap`.
- Small uppercase labels with wide letter-spacing (11–12px) like the reference
  ("WEB DEVELOPER", "YEARS EXPERIENCE").

### Graphic aesthetic (from the reference, in a light palette)
- Editorial, poster-like layout on ivory: huge condensed type, thin ink hairline
  dividers between sections and between stats, generous whitespace.
- The giant word **"PORTFOLIO"** in electric blue fills the hero width, with my
  background-removed portrait standing in front of it.
- Orange **sparkle/star icons** (✦) as small accents: next to "Available for freelance",
  beside headings, and in the quote panel.
- Big blue condensed **numbers** (`01`, `02` …) label projects and process steps.
- Icons inside thin circular outlines (process steps, contact rows).
- Skill chips: small uppercase outlined pills in a grid.
- One solid **electric-blue panel** (the quote card) as the strong color block.
- **No drop shadows or hard offset shadows** (UI standards: cards are flat).

### Animation (classy, editorial)
- Hero: the "PORTFOLIO" letters rise into place behind a mask, then the portrait
  fades up, then the name and script greeting appear; the sparkle rotates slowly.
- Stats count up when they enter the viewport.
- Project cards: the screenshot zooms slightly (about 1.04) inside its frame on hover,
  and the arrow slides right.
- Process steps: the vertical connecting line draws down as you scroll.
- Scroll reveals: fade-up about 16px, staggered about 60ms per item, once only.
- Cards: hover lifts 2px and the border warms to orange (no shadow).
- Buttons: arrow icon slides right on hover.
- Page transitions with `AnimatePresence` (fade/slide, about 250ms).
- Section titles slide up slightly as they enter.
- Respect `prefers-reduced-motion`: turn off looping and parallax motion, keep simple fades.
- Animate only `transform` and `opacity`.

---

## Site map and navigation

Multi-page site. The header (logo = **my full name from the resume**) has:
Work · Demos · Services · About · Contact, plus a "Download resume" secondary button.
On phones it becomes a Chakra Drawer menu. Active link is clearly marked.

| Route | Page |
|---|---|
| `/` | Home |
| `/work` | Work index (case studies) |
| `/work/eagles-hotel` | Case study: Eagles Hotel website |
| `/demos` | Demos index |
| `/demos/shop` | Demo: e-commerce store |
| `/demos/booking` | Demo: appointment booking |
| `/demos/coffee` | Demo: coffee shop |
| `/demos/restaurant` | Demo: restaurant / food ordering |
| `/services` | Services |
| `/about` | About, experience and skills |
| `/contact` | Contact |
| `*` | Graphic 404 page with links home |

**Project-to-project navigation:** every case study and demo page ends with a
**Previous / Next** bar that walks one sequence:
Eagles Hotel → Shop → Booking → Coffee → Restaurant → (back to Eagles Hotel).
Each also has a "Back to all work" or "Back to all demos" link.

Lazy-load (code-split) every demo route.

---

## Page content

All copy lives in typed content files (`src/content/profile.ts`, `experience.ts`,
`skills.ts`, `services.ts`, `projects.ts`, `demos.ts`), not hard-coded in components.
**Fill them from `public/resume.pdf`.** Where the resume has no answer, insert
`// TODO(maki):` and list every TODO for me at the end.

### Home `/` (follow `docs/reference-design.png` section by section)
1. **Top strip**: small uppercase label at left ("WEB DEVELOPER / DIGITAL CREATOR", or
   the title from my resume); at right "AVAILABLE FOR FREELANCE ✦".
2. **Hero**:
   - Background: giant "PORTFOLIO" in Anton, electric blue, spanning the content width.
   - Center: my cutout portrait (`src/assets/me-cutout.webp` from Step 0b), standing
     in front of the giant word.
   - Left column: "Hello, I'm" in the script font (orange-dark `#C2410C` for contrast),
     my full name very large in Anton (ink, two lines), my role in blue uppercase,
     a 3–4 line bio from the resume, "AVAILABLE WORLDWIDE" with a globe icon, then the
     main CTA "View my work" (52px / 17px) and secondary "Download resume".
   - Right column: sparkle + "Turning ideas into powerful digital experiences" (rewrite
     in my voice), then a stats column separated by hairlines (e.g. years of experience,
     projects built, demos). **Take every number from the resume or ask me; never invent.**
   - On phones: stack name → portrait → stats; shrink the giant word so nothing scrolls sideways.
3. **Selected projects**: "SELECTED PROJECTS" heading, a hairline, and "View all projects →"
   at right. Three cards: screenshot on top; below it a big blue number (01–03), project
   name, type ("Hotel booking website", "E-commerce demo", "Booking demo") and an arrow.
   Card 01 is the Eagles Hotel case study (featured: "Client project" badge); 02 and 03
   are the shop and booking demos (with a "Demo" badge). Links go to their pages.
4. **Three-column band** (stacks on tablet and phone):
   - **Education and skills**: education entries with years right-aligned, then skill
     chips (outlined uppercase pills) from the resume.
   - **Work process**: five steps, 01–05, each with a circled icon and a short line:
     Discover, Ideate, Design, Develop, Deliver, joined by a vertical line.
   - **Quote panel**: solid electric-blue card, big orange quote mark, a short line about
     design in my voice (ivory text), my first name in the script font as a signature,
     and "LET'S CREATE SOMETHING GREAT TOGETHER ✦".
5. **Let's work together**: big Anton heading with an orange sparkle, two lines of text,
   contact rows with circled icons (email with copy button, GitHub or website,
   location), and a laptop mockup showing a screenshot of one of my projects.
   No contact form.
6. **Footer**: name, nav links, socials, "© year". Keep a clear gap above it.

### Work `/work` and case study `/work/eagles-hotel`
- The index is built for many projects, though only Eagles Hotel exists today.
  Add a quiet "More on GitHub" link (github.com/maki-matcha).
- Case study sections: overview (client, my role, timeline, stack), the problem
  (no online visibility for foreign guests, no online booking or payment, no admin
  tools), the solution and key features (online booking and payment, QR receipt and
  front-desk QR check-in, admin / front-desk / super-admin panels, multi-language,
  panorama room photos, SEO), process, screenshots gallery, outcome, links.
- Confirm details with me where unsure; mark them `TODO(maki)`. Booking IDs and codes
  never wrap.

### Demos `/demos` and each demo page
The demos index explains: "Sample sites showing what I can build for your business."

**Each demo is a separate, fully designed mini-site with its own fictional brand,
its own palette and its own single typeface**, so they look like four different
clients. Shared rules for every demo:
- A slim sticky bar at the top in the portfolio's theme:
  "Demo by [my name] · Back to portfolio". Plus a visible "Demo site, not a real
  business" note in the footer.
- Model the layout on proven, popular templates for that business type (study common
  patterns from well-known store, booking and restaurant templates) but write original
  code and copy. Don't copy anyone's template code, logos or brand names.
- Photos from **Unsplash** chosen to match each demo's brand colors and subject,
  downloaded into `src/assets/demos/<slug>/`, converted to WebP, lazy-loaded, with a
  photographer credit in the demo footer. Photo heroes follow the UI-standards overlay
  rule (25–35% dark overlay, 75–80% behind text, soft text shadow).
- Working front-end interactions with mock data (no real payments, no backend);
  state kept in React (cart, selections), prices in ₱ with tabular numerals.
- Form placeholders are local and realistic: "Juan dela Cruz", "juan@example.com",
  "0917 123 4567".
- End each demo with a portfolio-themed section: "What you'd get" (3–4 bullets: features,
  responsive, fast, easy to update) and a CTA "Want one like this?" linking to
  `/contact` (or a `mailto:` with a prefilled subject), then the Previous / Next bar.

| Demo | Fictional brand idea | Must include |
|---|---|---|
| `/demos/shop` | **Habi Home**, Filipino handwoven home goods | Product grid, category and price filters, sort with stable tie-breaker, product detail page or dialog, cart Drawer, checkout form UI ending in a mock order confirmation |
| `/demos/booking` | **Suklay Salon & Spa** | Service picker with duration and price, staff picker, calendar date picker, time-slot grid, booking summary, confirmation with a booking code |
| `/demos/coffee` | **Bukid Brew**, local beans (Benguet, Batangas barako) | Photo hero, menu with Tabs (coffee, non-coffee, pastries), our-story section, bean origins, hours, location map (OpenStreetMap embed), "Order for pickup" CTA |
| `/demos/restaurant` | **Kusina ni Lola**, Filipino home cooking | Menu by category with add-to-order, quantity stepper, order cart, pickup / delivery toggle, delivery address form, order summary and mock confirmation |

Feel free to suggest better fictional names, but keep them clearly made up.

### Services `/services`
Service cards (from my resume and these defaults, adjust to fit): business landing pages,
booking and reservation systems, online stores, website redesigns and maintenance.
Each card: what it is, who it's for, what's included, and a link to the matching demo.
Add a 4-step process (Discover → Design → Build → Launch). **No prices** unless I give them.

### About `/about`
Short bio, photo placeholder (`TODO(maki)`), experience timeline (OJT, freelance and
school projects from the resume), education, skills grouped (Frontend, Backend, Tools)
with Simple Icons logos, and the resume download button.

### Contact `/contact`
**No contact form.** Show: email with a copy-to-clipboard button (Chakra toast
"Email copied"), `mailto:` link, social links with icons (GitHub `maki-matcha`,
LinkedIn and others from the resume, `TODO(maki)` if missing), location (Philippines),
and expected response time.

---

## UI standards: project overrides and reminders

Follow `UI-STANDARDS.md` in full. For this project:
- **Typeface override**: the portfolio uses three fonts (Anton display, Allura script,
  Inter body) to match my reference. The script is only for the greeting and signature.
  Each demo still uses its own single typeface.
- The other pages (Work, Demos index, Services, About, Contact) reuse the Home page's
  visual language: Anton section titles, hairlines, blue numbers, sparkles, circled icons.
- **Cards stay flat**: no shadows, including hard offset "neo-brutalist" shadows.
- **Featured item**: the Eagles Hotel case study is the featured card (tint, badge,
  primary button, first position).
- Buttons: 40px desktop, 44px on touch or ≤860px, one larger hero CTA (52px / 17px),
  three levels (primary, secondary with a clear dark outline, tertiary text link).
- Header, sections and footer share one max width and gutter. Section spacing about
  48px desktop, 32px phone. Grid columns use `minmax(0, 1fr)`.
- No sideways scroll at 360, 375 and 768px; measure element boxes against the window.

## Quality bar
- Accessible: semantic landmarks, visible focus rings, alt text, keyboard-operable
  drawers, dialogs, tabs and calendar; contrast as listed above.
- Per-page `<title>`, meta description and Open Graph image.
- Lighthouse 90+ on performance, accessibility, best practices and SEO for Home.
- SPA routing works on the host (add the rewrite/redirect file for the existing
  deploy target).
- Clean structure: `src/components`, `src/pages`, `src/demos/<slug>`, `src/content`,
  `src/theme`.

## Done means
1. Every page and demo built, with content from the resume and a list of TODOs for me.
2. Checked at 375px and 768px and desktop with screenshots or notes per page.
3. `README.md` updated: how to run, how to edit content files, how to add a new
   case study or demo, how to deploy.
4. Changes committed on the `redesign` branch (don't merge or push to main without asking).

---

## Appendix: UI-STANDARDS.md (copied from the eagles project)

If the file is missing from the repo root, use this copy.

### Type
- One typeface across the whole site: headings, body, buttons, labels, prices and codes.
- Body text and nav links are 16px. On guest/customer pages nothing readable goes below
  12px; small uppercase labels and badges may be 11px. Staff/admin screens: not below 10.5px.
- Tabular numerals on body text so prices and dates line up.
- References and codes, such as booking IDs, never wrap across lines.

### Buttons
- One size everywhere: 40px tall desktop, 44px on touch or ≤860px wide. Every level the
  same height. The page's single main CTA may be about 52px tall with 17px text.
- Button text about 15px, bold.
- Primary: solid brand color, white text. Secondary: white background, clear dark outline.
  Tertiary (Back, Cancel): text only in brand color, underlined on hover.
- On a colored band, invert but keep the order: primary solid white, secondary white outline.

### Tap targets, mobile and tablet
- On touch screens every link, button, tab, chip and select is at least 40px tall.
- Rows of links inside cards become full 40px rows.
- No sideways scrolling at 360, 375 or 768px. Check every page at 375 and 768 before done.
- Check sideways scroll by measuring each element's box against the window, not `scrollWidth`.
- Grid columns use `minmax(0, 1fr)`, not plain `1fr`.

### Layout and spacing
- Header and nav line up with the page content column (same max width and gutter).
- About 40px between nav links; each link a 40px target.
- The footer never sits flush against the section above it.
- Section spacing tightens on phones (about 48px desktop, 32px phone).
- Width/gutter utilities set `padding-inline` only; never a `padding` shorthand that
  wipes vertical padding.

### Cards and lists
- Cards are flat, no drop shadow, not even on hover. A border defines the edge; on hover
  the border can warm to the brand color and the card can lift a couple of pixels.
- Information cards in the same group look the same (no tint on just one).
- A genuinely featured item may keep a light tint, a badge and a primary button, and goes
  first, top left.
- Ties in any sort order get a stable tie-breaker.
- Tag/chip lists inside cards are semi-bold (600) in a readable dark grey.

### Forms
- Every text input has a label and a realistic local example placeholder
  ("Juan dela Cruz", "juan@example.com", local phone format).

### Hero images
- Dark overlay strong enough for white text anywhere: about 25–35% over the whole image,
  deepening to about 75–80% behind the text. Add a soft text shadow.
