# Vincent Louise Collamat — Portfolio

Personal portfolio and four demo mini-sites. Vite + React 19 + TypeScript, React Router 7,
Chakra UI v3 (one token source) with Tailwind v4 utilities, motion, react-icons.

## Run it

```bash
npm install        # also runs `chakra typegen` (postinstall)
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ locally
npm run typecheck
```

> If you add new files while `npm run dev` is running and Tailwind classes in them don't
> apply, restart the dev server.

## Where things live

| What | Where |
| --- | --- |
| Your name, bio, email, links, "Let’s work together" text | `src/content/profile.ts` |
| Timeline (work, internship, school) and education | `src/content/experience.ts` |
| Skills and languages | `src/content/skills.ts` |
| Case studies (Eagle’s Hotel) and college projects | `src/content/projects.ts` |
| Services and process steps | `src/content/services.ts` |
| Demo list, order of the Previous / Next bar | `src/content/demos.ts` |
| Colours, fonts, radii (single source for Chakra **and** Tailwind) | `src/theme/tokens.ts` |
| Button variants and sizes | `src/theme/system.ts` |
| Resume download | `public/resume.pdf` |

Search for `TODO(maki)` to find the places that still need your input.

## Edit content

Content files are plain TypeScript objects — change the text and save. Never invent numbers:
stats on the home page are counted from the content files.

## Add a case study

1. Put screenshots in `src/assets/work/<slug>/` (convert with
   `node scripts/to-webp.mjs src/assets/work/<slug> 1600 82 path/to/*.png`).
2. Add an entry to `caseStudies` in `src/content/projects.ts` (import the images at the top).
3. It appears on `/work` and at `/work/<slug>`. Add the slug to `projectSequence` in
   `src/content/demos.ts` if it should be in the Previous / Next bar.

## Add a demo

1. Add a palette to `src/demos/palettes.ts` and photo credits to `src/demos/credits.ts`.
2. Create `src/demos/<slug>/<Name>Demo.tsx`; wrap it in `<DemoShell slug="<slug>" getList={[...]}>`
   and build from `src/demos/kit.tsx` (hero, nav, sections, fields, dialogs, drawers).
   Import its font (`@fontsource-variable/...`) at the top of the file.
3. Add metadata to `demos` in `src/content/demos.ts` and a lazy route in `src/App.tsx`.

## Theme

Tokens in `src/theme/tokens.ts` feed Chakra's `createSystem`; Tailwind's `@theme inline` in
`src/index.css` points at the Chakra CSS variables, so both read the same values. Tailwind's
preflight is not loaded (Chakra's reset is used). After changing recipes or tokens, regenerate
Chakra's types:

```bash
npm run theme:typegen
```

## Portrait cut-out

`scripts/cutout.py` removes the background from the portrait (rembg + pymatting).
It needs a local Python venv in `.tools/venv` (git-ignored, as are the models):

```bash
python -m venv .tools/venv
.tools/venv/Scripts/pip install "rembg[cpu]" pymatting pillow numpy scipy
.tools/venv/Scripts/python.exe -I scripts/cutout.py key   path/to/photo.jpg   # quick chroma key
.tools/venv/Scripts/python.exe -I scripts/cutout.py models path/to/photo.jpg  # model-based (downloads ~2 GB of models)
.tools/venv/Scripts/python.exe -I scripts/cutout.py export <result.png>       # clean up and write src/assets/me-cutout.*
```

Previews go to `docs/cutout-previews/`.

## Deploy

Vercel: import the repo, framework "Vite", output `dist`. `vercel.json` already rewrites all
routes to `index.html` (client-side routing) and sets long cache headers for hashed assets.

## Credits

Demo photos from Unsplash (photographers credited in each demo's footer). The demo businesses
are fictional.
