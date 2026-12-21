// ─────────────────────────────────────────────────────────────────────────────
// npm run sync
//
// Reads ../artwork-list.csv and the artwork folders next to this project, and
// prepares everything the website needs:
//   • a web-ready copy of every image that should be on the site, in
//     src/assets/art/<section>/ (resized, and with ALL hidden data removed:
//     GPS location, camera details, dates)
//   • src/data/artworks.json, the list of pieces the pages are built from
//
// Your original files are only read, never changed.
// Run it again whenever you edit the spreadsheet or add, replace or remove art.
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { folderRules, syncSettings } from '../src/site.config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const portfolio = path.resolve(project, '..'); // the "Portfolio Site" folder
const CSV_FILE = path.join(portfolio, 'artwork-list.csv');
const OUT_DIR = path.join(project, 'src', 'assets', 'art');
const DATA_FILE = path.join(project, 'src', 'data', 'artworks.json');
const CACHE_FILE = path.join(here, '.sync-cache.json');

const warnings = [];
const warn = (msg) => warnings.push(msg);

// ── CSV reading (handles quotes, commas inside quotes, Excel's BOM) ─────────
function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

// Find a column by the start of its name, so small header edits don't break it.
const col = (row, start) => {
  const key = Object.keys(row).find((k) => k.toLowerCase().startsWith(start.toLowerCase()));
  return key ? row[key] : '';
};

// ── Helpers ─────────────────────────────────────────────────────────────────
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const autoTitle = (stem) => stem.replace(/_?20\d{6}(_\d+)?$/, '').replace(/_/g, ' ');
const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();

function dateFrom(stem, year) {
  const m = stem.match(/(20\d{2})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : year ? `${year}-01-01` : '';
}

// "2min30sec_shortpose…" → "2 min 30 s"
function poseLength(stem) {
  const m = stem.match(/^(\d+)min(?:(\d+)sec)?/i);
  if (!m) return '';
  return m[2] ? `${m[1]} min ${m[2]} s` : `${m[1]} min`;
}

// Sculpture file names end in a series word: pouringmetal_aluminumcast_… → aluminumcast
function seriesOf(stem) {
  const parts = stem.replace(/_?20\d{6}(_\d+)?$/, '').split('_');
  return parts.length > 1 ? parts[parts.length - 1] : parts[0];
}

// Figure drawing folders → group label and sort order
function figureGroup(relDir) {
  const parts = relDir.split('/').slice(1).filter(Boolean); // after "Life Figure Drawing"
  const medium = parts[0] || '';
  const pose = parts[1] || '';
  const poseRank = /long/i.test(pose) ? 0 : /medium/i.test(pose) ? 1 : 2;
  const mediumRank = /pencil|ebony/i.test(medium) ? 0 : 1; // ebony pencil first, then charcoal
  // By pose length (long → medium → short), ebony then charcoal within each
  return { group: [medium, pose].filter(Boolean).join(' · '), groupRank: poseRank * 10 + mediumRank };
}

// ── Main ────────────────────────────────────────────────────────────────────
if (!fs.existsSync(CSV_FILE)) {
  console.error(`Could not find ${CSV_FILE}`);
  process.exit(1);
}
const rows = parseCsv(fs.readFileSync(CSV_FILE, 'utf8'));
const cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) : {};
const newCache = {};
const artworks = [];
const written = new Set();
const homeNumbers = new Map();

for (const row of rows) {
  const rel = col(row, 'Path').replace(/\\/g, '/');
  if (!rel) continue;
  const src = path.join(portfolio, rel);
  if (!fs.existsSync(src)) { warn(`Missing file (listed in the spreadsheet): ${rel}`); continue; }

  const show = col(row, 'Show on site').toLowerCase();
  if (show === 'no') continue;
  if (show === '' && !syncSettings.showUnmarked) continue;

  const rule = folderRules.find((r) => rel.startsWith(r.folder));
  if (!rule) { warn(`No section for folder: ${rel}`); continue; }

  const ext = path.extname(rel);
  const stem = path.basename(rel, ext);
  const relDir = path.dirname(rel);
  const title = col(row, 'Title');
  const year = col(row, 'Year');
  const untitled = !title || title === autoTitle(stem);

  // Homepage order: a number, or blank
  const orderRaw = col(row, 'Homepage order');
  let homeOrder = null;
  if (orderRaw) {
    const n = Number(orderRaw.replace(/[^\d.]/g, ''));
    if (Number.isFinite(n) && orderRaw.match(/\d/)) {
      homeOrder = n;
      if (homeNumbers.has(n)) warn(`Homepage order ${n} is used twice: "${homeNumbers.get(n)}" and "${title}"`);
      homeNumbers.set(n, title);
    } else warn(`Homepage order "${orderRaw}" for "${title}" is not a number, so it was skipped`);
  }

  // Make the web copy (only if the original changed since last time)
  const meta = await sharp(src).metadata();
  const keepPng = ext.toLowerCase() === '.png' && meta.hasAlpha && rule.section === 'design';
  const outRel = `${rule.section}/${slugify(stem)}.${keepPng ? 'png' : 'jpg'}`;
  const out = path.join(OUT_DIR, outRel);
  const stat = fs.statSync(src);
  const key = `${stat.size}-${Math.round(stat.mtimeMs)}-${syncSettings.maxSize}`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (cache[rel] !== key || !fs.existsSync(out)) {
    let img = sharp(src)
      .rotate() // respect the camera's orientation, then drop the tag
      .resize({ width: syncSettings.maxSize, height: syncSettings.maxSize, fit: 'inside', withoutEnlargement: true });
    // sharp writes no EXIF/GPS/XMP data unless asked to, so the copy is clean.
    img = keepPng ? img.png({ compressionLevel: 9 }) : img.flatten({ background: '#ffffff' }).jpeg({ quality: 86, mozjpeg: true });
    await img.toFile(out);
    process.stdout.write('.');
  }
  newCache[rel] = key;
  written.add(path.normalize(out));

  const outMeta = await sharp(out).metadata();
  let color = col(row, 'Homepage color');
  if (!/^#[0-9a-f]{6}$/i.test(color)) {
    if (color) warn(`Homepage color "${color}" for "${title}" is not like #C7261F, so a color was picked automatically`);
    color = toHex((await sharp(out).stats()).dominant);
  }

  const medium = col(row, 'Medium');
  const entry = {
    stem,
    file: outRel,
    section: rule.section,
    title: untitled ? '' : title,
    year,
    date: dateFrom(stem, year),
    medium,
    dimensions: col(row, 'Dimensions'),
    alt: col(row, 'Notes') || [untitled ? 'Untitled' : title, medium, year].filter(Boolean).join(', '),
    homeOrder,
    color: color.toUpperCase(),
    width: outMeta.width,
    height: outMeta.height,
  };
  if (rule.section === 'figure') Object.assign(entry, figureGroup(relDir), { pose: poseLength(stem) });
  if (rule.section === 'sculpture') entry.series = seriesOf(stem);
  if (/(^|\/)animation(\/|$)/i.test(relDir)) entry.animation = true;
  if (homeOrder != null && Math.max(entry.width, entry.height) < 1200)
    warn(`Homepage piece "${title}" is only ${entry.width}×${entry.height}px: a larger scan would look sharper`);
  artworks.push(entry);
}

// Remove web copies of art that is no longer on the site
function clean(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { clean(p); if (!fs.readdirSync(p).length) fs.rmdirSync(p); }
    else if (!written.has(path.normalize(p))) { fs.unlinkSync(p); console.log(`\nRemoved ${path.relative(project, p)}`); }
  }
}
clean(OUT_DIR);

artworks.sort((a, b) => a.section.localeCompare(b.section) || b.date.localeCompare(a.date) || a.stem.localeCompare(b.stem));
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
fs.writeFileSync(DATA_FILE, JSON.stringify({ generated: new Date().toISOString(), count: artworks.length, artworks }, null, 2) + '\n');
fs.writeFileSync(CACHE_FILE, JSON.stringify(newCache, null, 2));

// ── Report ──────────────────────────────────────────────────────────────────
console.log(`\n\n${artworks.length} pieces ready.`);
const bySection = {};
for (const a of artworks) bySection[a.section] = (bySection[a.section] || 0) + 1;
for (const [s, n] of Object.entries(bySection)) {
  const untitled = artworks.filter((a) => a.section === s && !a.title).length;
  console.log(`  ${s.padEnd(10)} ${String(n).padStart(3)} pieces${untitled ? `  (${untitled} still need a title)` : ''}`);
}
const home = artworks.filter((a) => a.homeOrder != null).sort((a, b) => a.homeOrder - b.homeOrder);
console.log(`\nHomepage (${home.length}): ${home.map((a) => a.title || a.stem).join(' → ')}`);
if (warnings.length) {
  console.log('\nPlease check:');
  for (const w of warnings) console.log(`  • ${w}`);
}
