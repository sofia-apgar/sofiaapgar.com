# sofiaapgar.com

Sofia Apgar's portfolio website, built with [Astro](https://astro.build) and
published free on GitHub Pages at **https://sofiaapgar.com**.

You don't need to touch code to update the site: ask Claude Code to do the
steps below. This page explains what happens, so you know what to ask for.

---

## How the site gets its content

Everything about the artwork comes from **`artwork-list.csv`** in the
*Portfolio Site* folder (one folder up from this one). Open it in Excel.

| Column | What it does |
|---|---|
| **Homepage order** | `1`, `2`, `3`… puts a piece on the homepage in that order. Blank = not on the homepage. The homepage always opens on #1. |
| **Homepage color** | The color panel behind the piece on the homepage, like `#C7261F`. Blank = picked automatically from the artwork. |
| **Show on site** | `yes` = show it, `no` = hide it. Blank = shown for now (you can change this in `src/site.config.mjs`). |
| **Title, Year, Medium, Dimensions** | The caption shown under the piece. A piece whose title is still the automatic one from its file name shows as "Untitled". |
| **Notes / alt text** | A short description of the image for people using screen readers. |
| Section, File, Path | Where the file lives. Don't edit these. |

The **folder** a picture is in decides its section on the Work page
(e.g. `Sculpture` → Sculpture, `Digital Media/character art & designs` →
Character Design). The rules are in `src/site.config.mjs`.

## Adding or changing a piece

1. Put the image in the right folder in *Portfolio Site* (a big, sharp file is best).
2. Add a row for it in `artwork-list.csv`, or ask Claude to add it.
3. Ask Claude: **"sync the art and check it"**. That runs `npm run sync`, which:
   - makes a web-ready copy of each image in `src/assets/art/` with **all hidden
     data removed (including GPS location)**, so your original files are never
     uploaded,
   - updates `src/data/artworks.json`,
   - reports anything to fix (missing files, duplicate homepage numbers,
     pieces that still need a title, low-resolution homepage pieces).
4. Preview, then publish (below).

## Previewing

Ask Claude to **"preview the site"**. That runs `npm run dev` and gives you
a link like `http://localhost:4321` that only works on your computer.

## Publishing

Ask Claude to **"publish the site"**. That saves the changes with Git and
pushes them to GitHub. GitHub then builds and publishes the site
automatically (see `.github/workflows/deploy.yml`). It's live in a minute or two.

## Where things are

| To change… | Edit |
|---|---|
| Artwork, homepage order, captions | `../artwork-list.csv`, then sync |
| Section order, names, colors, cover pictures | `src/site.config.mjs` |
| Sculpture parts and step captions | `src/site.config.mjs` (`sculptureSeries`) |
| Figure drawing note, cover pictures, videos | `src/site.config.mjs` (`sections`) |
| Email, Instagram, commissions link | `src/site.config.mjs` (`site`) |
| Project pages (Between Us, 21) | `src/content/projects/*.md` |
| About, CV, Contact text | `src/pages/about.astro`, `cv.astro`, `contact.astro` |
| Colors and fonts | top of `src/styles/global.css` |

## Commands (for Claude or anyone helping)

```
npm install        # once, after downloading the project
npm run sync       # rebuild images + data from ../artwork-list.csv
npm run dev        # preview at http://localhost:4321
npm run build      # build the finished site into dist/
```

## Domain

`public/CNAME` tells GitHub Pages the site lives at `sofiaapgar.com`. The DNS
records at Squarespace (Domains → sofiaapgar.com → DNS) should be:

- 4 **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- 1 **CNAME** record for `www` → `<github-username>.github.io`

Then, in the GitHub repository: Settings → Pages → Custom domain =
`sofiaapgar.com`, and tick **Enforce HTTPS** once it's offered.
