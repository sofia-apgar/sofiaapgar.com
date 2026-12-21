// Connects the artwork list (made by `npm run sync`) to the image files, and
// offers small helpers the pages use.
import data from '../data/artworks.json';
import { notInGalleries } from '../site.config.mjs';

// Every web-ready image, keyed by its path, e.g. "../assets/art/painting/x.jpg"
const files = import.meta.glob('../assets/art/**/*.{jpg,jpeg,png}', { eager: true, import: 'default' });

/** All pieces that have an image, newest first within each section. */
export const artworks = data.artworks
  .map((a) => ({ ...a, img: files[`../assets/art/${a.file}`] }))
  .filter((a) => a.img);

/** Find one piece by its original file name (without .jpg / .png). */
export const find = (stem) => artworks.find((a) => a.stem === stem);

/** Pieces shown in a section's gallery. */
export const inSection = (id) =>
  artworks.filter((a) => a.section === id && !notInGalleries.includes(a.stem));

/** Homepage pieces in the order set in the spreadsheet. */
export const homeWorks = artworks
  .filter((a) => a.homeOrder != null)
  .sort((a, b) => a.homeOrder - b.homeOrder);

/** "Untitled" when the spreadsheet still has the automatic title. */
export const titleOf = (a) => a.title || 'Untitled';

/** The second caption line: year · medium · dimensions */
export const detailsOf = (a) => [a.year, a.medium, a.dimensions].filter(Boolean).join(' · ');

/** Image widths to generate for a piece, never larger than the piece itself. */
export function widthsFor(a, steps = [400, 700, 1000, 1400, 2000]) {
  const w = a.img.width;
  return [...steps.filter((s) => s < w), w];
}
