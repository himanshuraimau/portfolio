# Himanshu Rai’s portfolio

A static [Astro](https://docs.astro.build) site at [enghimanshu.online](https://enghimanshu.online). Content lives in Astro Markdown collections; the visual shell is plain CSS and small browser scripts.

Newsreader is self-hosted through Fontsource for the reading typeface; JetBrains Mono is used sparingly for dates and technical metadata. The typefaces are covered by their bundled licenses.

## Routes and content

- `/` — one continuous page with intro, work, lab, notes, and photos. A single full-width print panorama stays fixed at the top and changes scene as the next section scrolls beneath it. The fixed bottom navigation uses section anchors; its dog marker follows native scrolling, with gentle section snapping and no visible browser scrollbar.
- `/work/` — direct experience index retained for existing links
- `/lab/` — direct project index retained for existing links
- `/work/<slug>/` — existing project details, retained for old links
- `/notes/` and `/blog/...` — direct writing archive and original post URLs
- `/photos/` — direct photographic print page, ready for full photo selections
- `/resume/` — printable résumé

Add projects in `src/content/projects/` and articles in `src/content/blog/<section>/<category>/`. Keep the existing frontmatter shapes in `src/content.config.ts`. Shared links and site metadata live in `src/consts.ts`.

## Local development

Use Bun and Node 22 or newer.

```sh
bun install
bun astro dev --background
bun astro dev status
bun astro dev logs
bun astro dev stop
bun run build
bun run check
```

## Replacing the provisional header art

The current panoramas are generated from the three dithered prints already in `public/prints/`. These are temporary until selected edited photographs are available. They are actual site assets, not images from the visual reference.

1. Put a clean, edited sRGB JPG, PNG, TIFF, or WebP in `assets/photography-source/`. This folder is gitignored; do not place RAWs or private originals under `public/`.
2. In `assets/hero-config.json`, change a scene's `source` to that path and set `preDithered` to `false`. Tune the normalized `desktopCrop` and `mobileCrop` rectangles: `[x, y, width, height]`, each value from 0 to 1. Adjust `seed` if desired.
3. If needed, install the offline image dependency with `python3 -m pip install -r requirements-art.txt`.
4. Run `python3 scripts/generate-hero-art.py`. Review both themes and both crop sizes in `public/art/`, then run `bun run build`.

The script orients the input, crops it, downsamples it, applies a limited-color Floyd–Steinberg dither, and writes deterministic, lossless WebP variants with a pixel-level transparent dissolve. It strips source metadata from the outputs. The current two-color prints bypass re-dithering and receive theme-specific palettes. It also makes purpose-sized print thumbnails to avoid moiré on phones. Header art references only generated files in `public/art/`. A missing generated file leaves a plain canvas.

The gallery in `src/components/PhotoGallery.astro` currently displays the existing prints. When full photographs are supplied, add optimized web derivatives to `public/photos/` and update the gallery's image data and alt text. Publish location, exposure, equipment, or composite details only after verifying them.

## Current content gaps

The repository has no edited source photographs or full-quality gallery images yet. The résumé gives no dates for the experience entries; the Work page therefore presents them without dates. There is no résumé PDF; `/resume/` has a Print / Save PDF control.
