# Portfolio redesign — an engineer's field notebook

**Implementation brief for the coding agent working inside Himanshu's existing portfolio repository**

## 1. Mission

Redesign the existing portfolio in place. The result should feel like a carefully maintained personal website: quiet, literary, technically credible, and unmistakably mine.

The visual reference is [funinkina.com](https://funinkina.com/), the shared light-mode screenshot, and my 14.7-second screen recording. I especially like the opening impression: an atmospheric, dithered panorama, generous negative space, understated serif text, a compact introduction, and unobtrusive navigation.

Preserve that high-level emotional and spatial language, but make a new design. Do **not** clone the reference's frontend, layout pixel-for-pixel, source code, illustrated scenes, mascot, text, or assets. The core visual material must come from my own photography — especially my astrophotography, blue-hour skies, moon shots, and landscapes. Use a distinct type hierarchy, color system, navigation treatment, and section compositions.

The working concept is **an engineer's field notebook**: observations about machines, experiments, and the night sky. This is an internal design concept, not necessarily a slogan to display.

Do not start a separate demo project. Inspect, refactor, and improve the real portfolio while retaining its existing content and functionality.

### Priorities

1. Make the homepage visually exceptional; spend the most iteration time here.
2. Establish a coherent page shell that carries the same visual identity across sections.
3. Make my engineering work, research, writing, and photography easy to discover.
4. Keep the implementation fast, maintainable, responsive, and accessible.
5. Use genuine evidence, not invented credentials, projects, results, or activity.

## 2. What to take from the reference

These observations come from the supplied screenshot and sampled frames of the silent screen recording. They describe visible design, not its underlying implementation.

| Recording time | Observed design | Translate into my portfolio |
|---|---|---|
| 0–1.25 s | Full-width illustrated strip dissolving into dark canvas; compact intro in open space | My own dithered sky photograph as the opening scene; a stronger but still compact personal introduction |
| 2.5 s, 6.25 s | Small illustrated project entries arranged in two columns | Editorial project index with original thumbnails, short engineering summaries and actual repository links |
| 3.75–5 s | Writing archive with clearly aligned dates; footer below longer content | Chronological field notes with month/year, title, and optional topic |
| 7.5 s | Running applications presented as larger image-led rows | A demos section only if I have verified, publicly accessible running applications |
| 8.75–13.75 s | Compact chronological experience list; expandable-looking rows; custom decorative line | An original observation log with dates, simple marker dots and accessible disclosure controls |
| Across recording | Section-specific panoramas, subtle texture, visible active navigation, a small moving cat, dark theme | Route-specific photographs, restrained contrast, a simple orbit marker rather than a copy of the cat |

The reference screenshot demonstrates a light theme as well. Neither the actual font, colors, asset processing algorithm, nor source code has been verified.

**Do not overfit to the reference's dimensions.** Preserve its restraint and the relationship between artwork, space, text, and navigation, not its exact composition.

## 3. First: audit the existing repository

Before changing files:

- Identify the framework, package manager, routing approach, content collections, CSS strategy, build/deploy process, and README.
- Inspect current pages, data, components, assets, blog posts, resume, contact links, and any existing photography. Determine which user-facing features and URLs must survive.
- Record the current build/test status and take baseline desktop/mobile screenshots if browser tooling is available.
- Inventory photo files. Identify source images the owner provided or that already belong to the portfolio. Do not fetch the reference website's artwork, icons, or code.
- Preserve existing valid content, URLs, metadata, public APIs, analytics choices, blog permalinks, and SEO settings. Do not overwrite uncommitted user changes.
- Verify that all facts in the design are consistent with the actual repository. If something is unknown, omit it from published pages; document it as an unresolved content item in the implementation report.
- Use the current stack. Do not migrate to a new framework for aesthetic reasons. Avoid installing large UI libraries or animation frameworks.

Then implement in incremental steps. Establish the design tokens and app shell first, followed by the home page, assets, internal pages, and validation. Do not stop at a design plan.

## 4. Visual identity

### Design principles

- Editorial, personal, slightly nostalgic; not a dashboard or startup landing page.
- A photographic atmosphere, not generic pixel-art illustrations.
- Typography and spacing establish hierarchy. No gradient text, neon glows, excessive borders, pill badges, fake terminal windows, circular skill meters, or oversized hero marketing copy.
- Natural photographic colors may be muted and mapped to a small custom palette. The site itself stays low-saturation.
- Keep the background mostly empty. A page should feel calm without sacrificing information or accessibility.
- Photography is the expressive element; body text and controls are functional.
- Images and type should not look like a screenshot flattened into a webpage. All text and links remain semantic HTML.

### Color tokens (starting point, tune against actual photography and contrast)

| Token | Light: warm film paper | Dark: night observation |
|---|---|---|
| Canvas | #F5F0E6 | #171D20 |
| Main text | #282D2B | #EAE3D7 |
| Secondary text | #515B56 | #B6B8B0 |
| Quiet metadata | #59645E | #A1ABA9 |
| Link / selected | #365B70 | #B5D4DA |
| Warm accent | #A85F37 | #E3AE77 |
| Hairline | #D9D6C9 | #394349 |
| Focus ring | #285B80 | #A5D5EC |

These are original proposed colors, not measured values from the reference. Audit contrast in both themes; alter a token rather than using low-opacity text where contrast fails.

### Typography

Choose a readable, expressive serif such as Newsreader (if acceptable under its license and existing setup), or retain the portfolio's existing quality serif; use Georgia as fallback. Pair it with a restrained monospace for dates and camera metadata (IBM Plex Mono or system monospace). Self-host legally usable WOFF2 fonts if needed. Avoid loading several families or every weight.

- Name / home H1: 28–34px, semibold; mobile 26–30px.
- Main section H1: 25–30px.
- Body introductions: 18–19px; line height 1.55–1.7.
- Listings: 17–18px.
- Metadata: 12–14px, monospace, normal letter spacing or at most 0.03em.
- Nav: 14–16px. Accessible tap area even when the label is small.
- Reading measure: 60–72 characters; narrower on mobile.
- Prefer normal sentence case. No need to imitate the reference's writing style or lowercase labels.

### Texture

Begin with a solid background. If subtle grain improves the result, create a tiny original, tileable noise texture with very low opacity (approximately 1–2%). Never apply noise over text or make it impede legibility. Avoid full-screen continuous CSS filters, canvas rendering, or animated random noise.

## 5. Home page — the main design deliverable

### Composition

The homepage is a single restrained scene on a normal desktop viewport. The opening art should be encountered immediately, with the introduction clearly readable without scrolling. A second scroll position can reveal existing extended content, but do not crowd the initial viewport with cards.

Illustrative layout, not a pixel specification:

```text
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│           MY DITHERED BLUE-HOUR / NIGHT-SKY PANORAMA             │
│  photographic detail → sparse pixels → transparent canvas       │
│                                                                 │
│                                     [field note / photo credit] │
│                                                                 │
│                     Himanshu [verified name]                    │
│                     BENGALURU · 23:28 IST                       │
│                                                                 │
│                     Two short paragraphs about my work,        │
│                     what I am exploring, and photography.      │
│                                                                 │
│                     GitHub · Email · LinkedIn · Résumé          │
│                                                                 │
│                                                                 │
│                     ────────────────────────────────────        │
│                     Home   Work   Lab   Notes   Photos    ◐     │
└─────────────────────────────────────────────────────────────────┘
```

This is a conceptual arrangement. Do not draw the decorative frame or the bracketed placeholders in the final site.

### Opening artwork

- Use one owned, carefully chosen photograph rather than a gallery carousel in the homepage hero.
- First choice: a wide twilight landscape, skyline silhouette, or night-sky image with an interesting horizontal composition. A moon photo can work if the moon is intentionally placed off-center, not enlarged to fill the whole strip.
- Hero spans the viewport width. Aim for roughly 190–260 CSS px of depth on desktop, 110–160px on phones. Do not force the foreground subject into a narrow strip: adjust focal crop per screen size.
- A full-bleed crop gives a strong first impression, while the **lower edge breaks up into sparse, crisp pixels**, visually dissolving into the exact page canvas on either theme. A hard rectangular image edge will spoil the look.
- Keep the opening scene recognizable. Pixelation must not turn the moon into an indistinct blob, flatten the sky, or generate fake stars.
- Optionally include a small, accessible photo-credit/caption just below the art, aligned to the content column's right edge; actual capture location, month, or exposure details only when available. The photograph itself should remain free of overlaid text.
- Use art-directed light and dark variants of the same source or deliberately selected owned photographs. The images must look intentional in both themes.

### Content block

Use a centered page container approximately 740–800px wide (max-width), with a left-aligned text flow within it. On large desktop, let the open space above and below the intro breathe rather than hard-coding the reference's exact vertical position.

A responsive layout can use an app shell with rows for hero, content, and footer navigation:

```css
.site-shell {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  grid-template-rows: auto 1fr auto;
}
.site-content {
  inline-size: min(100% - 2 * var(--gutter), 48rem);
  margin-inline: auto;
}
.home-main {
  display: grid;
  align-content: center;
  padding-block: clamp(3rem, 7vh, 6rem);
}
```

Define gutters (20–24px mobile, 32–40px desktop). Place the photo caption outside the vertically centered area, or as part of the hero, if it is used. Never use absolute pixel offsets for positioning the text. On short or landscape mobile screens, allow natural scrolling.

### Suggested introduction copy (edit against repository facts)

> I'm Himanshu, an engineering undergraduate and an intern at Morgan Stanley. I'm learning to build efficient AI systems, with a particular interest in LLM inference, distributed systems and GPU computing.
>
> Outside of engineering, I photograph the sky and document the things I learn.

Use the current portfolio's verified full name and actual status. The above reflects known context, not permission to invent a job title, claim production experience, publish internship details, or add a future achievement. Link the words about AI systems to real projects/notes if relevant, and sky to the photography page. Keep the personal tone direct and short.

Header metadata: Bengaluru, India, plus an optional live clock displaying **Asia/Kolkata** time (24h and explicitly IST). Do not infer the visitor's current location. Update at most once per minute; avoid unnecessary hydration mismatch or continuous updates. Make the date/time non-live to screen readers unless requested.

Contact row: actual GitHub, email, LinkedIn, résumé and optional X link. Use concise text links with optional original or correctly licensed 14–16px icons. Preserve accessible names. Hide unavailable links.

### The unique signature

Instead of the reference's cat, flower timeline, or copied pixel objects:

- Use a tiny original orbit / crescent marker on the active nav item. A filled dot, slight arc or small phase mark is enough.
- Use a narrow monospaced date/exposure annotation for a photograph only when metadata is known.
- Let the identity come from the owner’s photographs and engineering notebook, not retro gimmicks.
- A restrained photographic sequence may change between sections, but prioritize the quality of a still scene before implementing transitions.

## 6. Photography-to-dithered-art pipeline

### The specific visual effect

The reference is closer to **limited-palette pixel art with dithering and an irregular stippled dissolve** than ordinary pixelation.

- Pixelation reduces spatial resolution and makes the pixel grid visible.
- Palette quantization reduces the number of colors.
- Dithering distributes color quantization error (Floyd–Steinberg) or uses a spatial threshold (ordered Bayer dithering) to suggest smooth tones through visible dots.
- A separate transparency mask breaks the lower edge into sparse pixels, merging the image with the page.

A simple CSS blur, a low-quality JPEG, posterize alone, or a blocky enlarged thumbnail is not enough. Dither the actual raster at a low working resolution and upscale using nearest-neighbor interpolation. Do not dither typography or UI screenshots globally.

### Source preparation

1. Keep the RAW/JPEG/TIFF source unchanged and outside public deploy directories. Use only owner-approved photos. Retain original full-quality photos for the photography gallery.
2. Export a clean, color-corrected sRGB derivative before dithering (e.g. from the owner's existing RAW editor). If a source is an edited moon/star composite, retain that fact in gallery captions when relevant.
3. Remove obvious noise and hot pixels where appropriate, before quantizing, while preserving real stellar detail. Do not add a synthetic sky or fake astronomical objects.
4. Choose a broad crop around the subject. For a moon, preserve the disk and visible detail; for a landscape, preserve the horizon's shape. Avoid a crop that is just smooth black sky.
5. For desktop make an art-directed crop about 5.3:1 to 7:1; for mobile prefer a dedicated 2.7:1 to 3.5:1 crop that keeps the same subject.
6. Keep key features mostly within the top 65–70% so the lower dissolve does not erase the subject.
7. Strip GPS and other unnecessary EXIF metadata from public derivatives. Keep only explicitly approved caption data.

### Starting presets to compare visually

| Preset | Working raster (desktop) | Color count | Dither | Best for |
|---|---:|---:|---|---|
| Fine celestial | 960 × 180 | 24–32 | Floyd–Steinberg | Stars, moon texture, fine sky detail |
| Film panorama | 800 × 150 | 16–24 | Floyd–Steinberg | Twilight and landscapes |
| Ordered print | 640 × 120 | 12–20 | 4 × 4 or 8 × 8 Bayer | More stylized graphic / printed texture |
| Mobile panorama | 320 × 112 (adjust per crop) | 16–24 | Same as chosen desktop preset | Narrow screens |

These are starts, not universal settings. The output needs a visible pixel structure without overly coarse blocks. Test each on a light and dark background at intended viewport sizes. Select one coherent approach, not three competing visual styles.

### Quick Linux workflow: ImageMagick 7

The following produces a first dithered preview from an already developed image. Run it against **copies** of photos, not the originals. Set gravity to the correct focal point or manually compose a crop first.

```bash
mkdir -p assets/generated/hero-previews

magick "your-photo.jpg" \
  -auto-orient -colorspace sRGB \
  -resize '800x150^' -gravity center -extent 800x150 \
  -modulate 100,82,100 \
  -dither FloydSteinberg -colors 20 -strip \
  PNG24:assets/generated/hero-previews/film.png

magick assets/generated/hero-previews/film.png \
  -filter point -resize 200% \
  assets/generated/hero-previews/film-2x.png
```

The first file is the low-resolution logical pixel grid. The 2x file is useful for examining the final art without blur. The preview does not yet contain the dissolve mask.

For comparison, repeat using a 960×180 / 28-color version. Adaptive palette quantization is a useful first pass, but if the results are too noisy or colors diverge between sections, use a curated shared palette and remap into it.

Build a swatch image containing the actual selected palette colors and use:

```bash
# palette.png must be an existing swatch image representing the desired palette.
magick "prepared-crop.png" -dither FloydSteinberg \
  -remap palette.png -strip "dithered-crop.png"
```

The final palette should be tuned by sampling the owner's images. A possible palette direction: ink blue, charcoal, muted teal, desaturated slate, warm grey, pale cream, copper, indigo and moon-white, with intermediate tones. Do not force a warm sunset palette on a blue night photograph.

For GUI work, use an image editor with indexed color and error-diffusion dithering: crop, scale down, reduce the palette, use dithering, then enlarge with nearest-neighbor interpolation for inspection. Export a lossless PNG. Do not use a lossy social-media image as the final asset if a clean original is available.

### The important finishing detail: a pixel-level dissolve

Do not simply apply a smooth CSS gradient to the bottom. Use a **binary transparency mask at the same logical resolution as the dithered image** so that the pixels are either opaque or absent.

The coding agent should implement an offline conversion script within the current project tooling. Use a maintained local raster library already available, or a lightweight pixel-processing dependency; do not build a server or runtime image-processing service for static headers.

Algorithm:

```text
Read source → orient → crop → color correct → downsample → quantize + dither

For each pixel (x, y) in the resulting W × H raster:
    dissolveStart = 0.65
    dissolveEnd = 0.99
    t = clamp((y / max(1, H-1) - dissolveStart) /
              (dissolveEnd - dissolveStart), 0, 1)
    keepProbability = 1 - smoothstep(0, 1, t)
    threshold = stableBayerThreshold(x, y)  # normalized [0,1)
    if t >= 1 or threshold >= keepProbability:
        alpha = 0
    else:
        alpha = 255

Write RGBA output losslessly at the logical raster resolution.
Optionally upscale 2× or 3× with nearest-neighbor before encoding.
```

For a less conspicuously repeated pattern, use a deterministic seeded noise or blue-noise threshold instead of Bayer for the **alpha mask**. Never use uncontrolled randomness in production; the same image and config should produce the same file. Consider a slight per-column fade start variation, bounded to a few pixels, to avoid a perfectly straight transition. Preserve an entirely transparent last row. Inspect that the mask leaves a clean, readable moon/horizon above it.

If source colors look wrong against a light background, create a light-theme palette variant, not a color inversion. Use transparent output in both so the final canvas color is the real CSS theme token. A deliberate lighter night-sky treatment with ink-toned dark areas can look like a printed photograph; keep the scene authentic.

Do not export JPEG for a binary-alpha image. Prefer PNG or verified lossless WebP with alpha. Avoid lossy compression that smears the dither dots.

### Production pipeline contract

Adapt paths to the existing repo. Keep source photography separate from generated public art:

```text
assets/
  photography-source/          # private originals / developed inputs, not public
  hero-config.json             # per-image source, crop, focal point, palette, mask
  generated/
    hero-previews/              # candidate comparison, not deployed
public/
  art/
    home-day.webp
    home-night.webp
    home-day-mobile.webp
    home-night-mobile.webp
    work.webp
    lab.webp
    notes.webp
    photos.webp
scripts/
  generate-hero-art.*          # reproducible offline generator, adapt language
```

The agent should provide a documented command (e.g. a package script) to regenerate the art after I add a new photo. Config should support:

- input path, output stem, route / theme;
- exact crop or focal coordinates and target aspect ratio for desktop/mobile;
- working width/height, palette or number of colors, dither method;
- dissolve start/end, deterministic seed if applicable, output encoding;
- optional owner-supplied alt text or public caption data.

Never reference unpublished originals in HTML, commit private GPS data, or ship the large source images as hero assets. A missing photo should produce a neutral CSS canvas or a deliberate plain header, not broken assets or stolen reference artwork. Keep the site functional and document the exact files I need to supply.

### Photo selection specific to my work

| Section | Candidate subject from my own library | Treatment |
|---|---|---|
| Home | Blue-hour sky, wide landscape, or a moon within a landscape | Warm paper / cool night variants; finest composition |
| Work | City skyline, architectural silhouette, travel or street scene | Restrained contrast and a clear horizon |
| Lab | My own close-up of hardware, workspace or nightscape | Graphically legible crop; fewer colors |
| Notes | Star field or evening sky | Fine dither; avoid losing isolated stars |
| Photos | An approved frame from a landscape or astronomy session | Hero uses dither; actual gallery displays normal, full-quality photographs |

These are proposed themes, not claims that matching source photos have been found. If only one approved photo exists, reuse its alternate crop sparingly until I provide more. No fabricated content.

### Rendering strategy

- Generate assets at build time or as an explicit offline task; no continuous WebGL, canvas or runtime dithering.
- Use <picture> with separate mobile/desktop sources and appropriate theme selection through the framework's established mechanism. Avoid loading both variants unnecessarily.
- Use image-rendering: pixelated where it yields a clean result. Compare against exact 2× asset sizing; scaling at fractional ratios can produce uneven pixels.
- Use object-fit and object-position for minor adjustments, but do most cropping offline so the dissolve remains visible.
- Reserve the header's space to avoid layout shifts, preload only the appropriate critical variant if needed, and lazy-load below-the-fold images.
- Use CSS background/color matching or transparent image assets; no white or black halo between the hero and body.

## 7. Site information architecture

Map the existing routes rather than replacing them blindly. Proposed public navigation:

**Home · Work · Lab · Notes · Photos**

Preserve and redirect existing routes where appropriate. An existing Projects route can become Lab in the navigation without breaking its URL. Existing blog posts keep their permalinks; don't rename or lose them. A running Demos/Live section can be part of Lab rather than creating an empty route.

| Section | Purpose |
|---|---|
| Home | Identity, current focus, contact, photography |
| Work | Internship, verified prior experiences, selected achievements |
| Lab | Completed projects, experiments, reproducible engineering work |
| Notes | Technical writing, research notes, and selected reading reflections |
| Photos | My photographs, optionally grouped by astronomy, landscapes, or dates |
| Resume | Preserve the current link and PDF if it exists; not a separate decorative page |

Secondary utilities (colophon, RSS, search, keyboard shortcuts, etc.) are optional and should only exist if they solve a real problem. Do not copy the reference footer's webring, search, privacy or terms links blindly.

## 8. Interior pages: distinct but consistent

### Work — observation log

- Show verified entries in reverse chronological order. Use a small monospace date column, a vertical hairline and small circular markers; not a flower or plant.
- Each entry: organization, verified role, short factual summary, date range. One or two concise detail bullets can be disclosed on interaction.
- Use semantic details/summary or a correctly wired button with aria-expanded and a visible focus state. Ensure items can be linked and read without animation.
- Use actual project outcomes/metrics only if supported by repository or approved content.
- No confidential employer architecture, client data, private documents, or non-public internal information.

### Lab — engineering projects

Prepare concise editorial entries with name, one-sentence problem/approach, maturity status when relevant, and actual source/demo links. Favor 4–6 good projects rather than thirty shallow entries. Use the existing project data.

On desktop, use a deliberately asymmetric layout: a featured project with an image or original diagram, followed by compact two-column text entries or a vertical index. On mobile, one column. Do not reproduce the reference's exact six-icon grid.

Project details can contain evidence:
- what was built and why;
- architecture/implementation;
- tests or reproducible benchmarks (hardware, workload and method);
- limitations and lessons;
- source code or demo links.

My interests include model implementations, LLM serving, inference kernels and distributed systems. Only present work already verified as completed/in progress. A study plan, course watched, or future idea is not a shipped system. If an existing project has no image, omit the thumbnail rather than using a generic placeholder.

### Notes — dated engineering journal

Use a simple reverse-chronological index; introduce a thin year divider and monospace month/day, and let titles carry most of the visual weight. Optional filter for verified topics (inference, CUDA, distributed systems, Linux, research), only where there is enough content.

Article view: comfortable line length, semantic headings, accessible code blocks, actual figures and citations, footnotes/links, usable tables. Allow strong diagrams and benchmark plots to remain high-resolution instead of pixelating technical evidence.

No fake article titles, publication claims, or generated summaries for articles that do not exist.

### Photos — contact sheet / photo journal

Photography deserves its own original design, rather than simply being a link in the bio. Use a clean responsive grid with generous gutters and image aspect ratios chosen by the actual photographs. Use an accessible full-size viewer if one exists or implement a simple keyboard-compatible lightbox with Escape close and focus restoration. Keep meaningful alt text and optional captions.

Display ordinary photos in their original aesthetic, optimized for the web. Use the dithered versions only for ornamental panoramas and optional collection covers. Do not replace all the original photography with pixel art. Preserve truthful labels for stacked or composite astrophotography when applicable. Do not expose location or camera metadata automatically without approval.

## 9. Shared navigation and theme behavior

- Place the main navigation near the bottom for short desktop pages, in the shared content container, separated by a subtle rule. Active route has a visible dot/orbit/crescent marker and text contrast.
- Put the theme button alongside the nav at desktop widths; use a real button whose accessible name describes the action, and an optional compact local clock in the intro.
- Prefer system theme for first visit unless portfolio settings already establish a preference; persist an explicit selection locally. Avoid a light/dark flash during initial rendering.
- On longer pages place navigation in a sensible sticky/footer treatment that cannot cover content or trap keyboard focus; on short mobile prefer normal flow if fixed position would consume reading space. Include safe-area padding as needed.
- Use real anchor links and correct aria-current="page". Preserve browser back/forward and deep links.
- Route changes may crossfade artwork over 150–250ms if no flicker and no excess downloads. Use simple CSS. Text should load immediately.
- All animations must honor prefers-reduced-motion. Default to static art. Never animate stars or film grain continuously.
- Keyboard traversal and visible focus must be correct in both themes. Ensure 44px practical tap targets where possible even if labels are compact.
- No custom mouse cursor, fake indicators, hidden navigation, automatic scroll hijacking, or decorative loading sequence.

## 10. Mobile and responsive specification

Check at minimum 360 × 800, 390 × 844, 768 × 1024, 1280 × 800, 1440 × 900 and 1920 × 1080; also desktop at 200% zoom.

- Artwork uses the dedicated mobile crop, not a severely center-cut desktop panorama.
- Intro starts above the fold on most phone screens, or scrolls naturally on very short screens.
- Name, bio, contact links and navigation reflow without horizontal scrolling.
- Layout uses consistent gutters, single-column lists, and readable typography rather than desktop content scaled down.
- At narrow widths navigation can wrap into two clean lines or use a compact row with textual links; no tiny labels or inaccessible overflow.
- Long titles, URLs, project names and code examples must wrap or scroll within their container appropriately.
- Images have stable dimensions and no gaps/stripes at the bottom edge.
- A fixed footer must not obscure content, bottom controls, virtual keyboards or focus targets.

## 11. Implementation details

Use the native capabilities of the existing framework:

- Shared shell / layout, site tokens, accessible navigation, theme provider, hero component, photo caption, list/timeline items, current content model and cards only where needed.
- Use CSS custom properties for themes and spacing.
- Prefer static/server-rendered pages where compatible with the current portfolio; the local clock, theme switch, and optional lightbox may need small client components.
- Keep existing content in its present format (Markdown, MDX, JSON, CMS, etc.). Avoid embedding facts directly in visual components; preserve existing editors.
- Keep images in a route/theme configuration map. Include a graceful missing-asset fallback.
- Avoid artificial UI complexity and third-party trackers or motion packages.
- Preserve titles/descriptions, Open Graph tags, canonical URLs, robots/sitemap behavior, semantic landmarks, existing redirects, and verified social/resume links.
- If using fonts that were not previously installed, ensure license compliance, optimized weights, swap behavior and fallback metrics; do not require a network font request for usable text.

Performance budgets as targets, not fabricated measurements:
- Homepage header assets: ideally under 200 KB per selected responsive/theme variant; prioritize image quality when testing a dithered lossless asset.
- No full gallery or unused theme artwork downloaded on initial render.
- Avoid a material increase in JS bundle size; do not add a new runtime image-processing dependency.
- Target LCP <= 2.5s, CLS <= 0.1, INP <= 200ms where meaningful measurements are available. Report the actual test device/network and measured results; do not claim scores based on the spec.

## 12. Execution order

### Phase A — foundation
- Audit current repository, note baseline, map current routes and content.
- Build original color/type/spacing tokens and minimal shared layout.
- Preserve navigation, semantic document structure, and theme persistence.

### Phase B — homepage and hero art
- Construct the responsive home shell, bio, contact row, and bottom nav.
- Locate approved photograph(s); generate a few candidate art presets and light/dark/mobile versions.
- Preview clean original vs fine dither vs stronger dither against both backgrounds at actual rendered scale.
- Select a hero that maintains subject clarity and a clean dispersed edge.
- If photographs are absent, complete the layout with the neutral fallback and document the expected input/config; do not invent images.
- Iterate on homepage screenshots before proceeding.

### Phase C — interior pages
- Refactor Work, Lab/projects, Notes/writing, Photos with the page-specific compositions above.
- Retain existing content and URLs; adapt, not delete.
- Reuse palette and typography; establish photographic variant mapping without clutter.

### Phase D — validation
- Verify navigation, all real links, content links, resume, disclosure controls, theme persistence, responsive behavior, photo viewer and browser history.
- Run the repository's existing formatting/lint/typecheck/test/build commands. Add targeted checks for any new generator or state logic where appropriate (deterministic output, missing inputs, alpha mask ends, both themes).
- Run accessibility inspection / axe if available. Check keyboard, focus, contrast, screen reader names, reduced motion, alt text and zoom.
- Capture screenshots for home and each modified page at desktop and mobile, in both themes where practical. Inspect rendered UI rather than trusting source code alone.
- Inspect real image pixels: no interpolation blur, wrong focal crop, compression halo, mismatched background, overly obvious repeating fade pattern, or leftover private metadata.
- Verify actual portfolio builds and no routes or content are unintentionally removed. Review git diff and report changes. Do not deploy/push without existing authorization.

## 13. Definition of done

- [ ] First viewport feels calm, memorable, and personal rather than like a generic engineering template.
- [ ] Homepage uses the reference's general principles but is recognizably Himanshu's design, not a visually indistinguishable copy.
- [ ] Header artwork is sourced from my photographs, not the reference's illustrations; if originals are unavailable a fallback works and the dependency is documented.
- [ ] Dithered artwork is crisp, palette-controlled, responsive, and dissolves into the background cleanly in light and dark themes.
- [ ] Name, location/time if used, bio, and real contact links are readable and accessible.
- [ ] Work, Lab, Notes, and Photos have distinctly designed views while preserving my existing content and URLs.
- [ ] Every button/link has a real purpose and works.
- [ ] No fake projects, claims, metrics or photography metadata.
- [ ] No unwanted new dependencies, third-party assets, or private source images exposed in production.
- [ ] Both themes, mobile, keyboard operation, reduced motion, 200% zoom and long content work.
- [ ] Production build passes; screenshots and any remaining issues are reviewed.
- [ ] A short README section explains how to add new photographs and regenerate header art.

## 14. Expected agent handoff

When implementation is complete, report:

1. What was changed, including route mapping and major components/files.
2. Before/after design decisions and why they make the portfolio original.
3. The photo input paths and exact command to regenerate dithered art.
4. Which photo versions were selected and remaining photo inputs needed.
5. Verification commands and concrete results, screenshots for both themes and mobile, and any unresolved shortcomings.
6. Any assumptions about existing content, theme, framework or assets.

This brief is intentionally independent of the existing portfolio framework; inspect the real repository to adapt implementation paths and avoid overriding existing decisions. Proposed fonts, colors, labels, image dimensions, and section names are starting points, not facts about the reference. The shared screenshots and screen recording were sufficient for the visual analysis; no reference source code was inspected or required.
