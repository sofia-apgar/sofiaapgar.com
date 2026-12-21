// ─────────────────────────────────────────────────────────────────────────────
// SITE SETTINGS
// The things you are most likely to want to change live in this one file:
// contact details, the order and look of the Work sections, and the
// step-by-step captions for the sculpture casting process.
//
// Which artworks appear, their titles, years, media and the homepage order
// all come from ../artwork-list.csv (see README.md), not from here.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: 'Sofia Apgar',
  tagline: 'Artist & scientist · Maryland',
  description:
    'Sofia Apgar is a Maryland-based artist and scientist working across acrylic and mixed media, sculpture and metal casting, live figure drawing, and digital art and animation.',
  email: 'sofia.apgar@gmail.com',
  instagram: 'soulfia.art',
  commissions: '/commissions/',
  redbubble: 'https://www.redbubble.com/people/SoulFia/shop?asc=u',
  // How many seconds each piece stays on the homepage before the next one.
  homepageSeconds: 7,
};

// Main menu, in order. `match` marks the current page.
export const nav = [
  { label: 'Work', href: '/work/', match: '/work' },
  { label: 'About', href: '/about/', match: '/about' },
  { label: 'CV', href: '/cv/', match: '/cv' },
  { label: 'Commissions', href: site.commissions, match: '/commissions' },
  { label: 'Contact', href: '/contact/', match: '/contact' },
];

// ── Work sections, in the order they appear on the Work page ────────────────
// id:     the web address, e.g. /work/painting/
// cover:  the file name (without .jpg/.png) of the picture on the Work page
// color:  the panel color behind that picture
export const sections = [
  {
    id: 'painting',
    title: 'Painting & Mixed Media',
    blurb: 'Acrylic, oil pastel, watercolor and ink',
    color: '#3F7A4A',
    cover: 'acrylicpainting_movingout_20260519',
  },
  {
    id: 'digital',
    title: 'Digital Painting',
    blurb: 'Digital paintings, collage and animation',
    color: '#C8321C',
    cover: 'vampiress_20250404',
    // Videos shown in the Animation part of the page (YouTube video ID = the
    // part after "v=" in the link). Fill in year/details when you have them.
    videos: [{ title: 'Angelus Mortis', youtube: 'lnUGT6R3HQs', details: 'Painted and animated in Krita, July 2025. A gift for a friend, featuring one of her original characters.' }],
    note: 'Pictured are a mix of my own original characters and gift or commissioned art of other people’s original characters.',
  },
  {
    id: 'character',
    title: 'Character Design',
    blurb: 'Character designs, sheets and illustrations',
    color: '#F2A900',
    cover: 'oksanaandsnaer_20260902',
    note: 'Pictured are a mix of my own original characters and gift or commissioned art of other people’s original characters.',
  },
  {
    id: 'sculpture',
    title: 'Sculpture',
    blurb: 'Clay, plus bronze and aluminum casts, step by step',
    color: '#8E959C',
    cover: 'cleanedup_aluminumcast_20251208',
  },
  {
    id: 'figure',
    title: 'Figure Drawing',
    blurb: 'Live sessions in ebony pencil and charcoal',
    color: '#2A2622',
    cover: '40min_longpose_20260918',
    // Shown at the top of the section page
    note: 'This section contains primarily unclothed figure studies drawn from live models.',
  },
  {
    id: 'design',
    title: 'Design',
    blurb: 'Lab logo and poster template, UMD',
    color: '#3A5BB0',
    cover: 'FIRECellEXlogoredesign_20251114',
  },
];

// Which folder in "Portfolio Site" feeds which section. First match wins, so
// the more specific folders come first.
export const folderRules = [
  { folder: 'Digital Media/character art & designs/', section: 'character' },
  { folder: 'Digital Media/paintings/', section: 'digital' },
  { folder: 'Digital Media/animation/', section: 'digital' },
  { folder: 'Digital Media/', section: 'design' },
  { folder: 'Traditional Media/', section: 'painting' },
  { folder: 'Sculpture/', section: 'sculpture' },
  { folder: 'Life Figure Drawing/', section: 'figure' },
];

// Photos *of* a piece (installation views, award photos) that belong on its
// project page or the About page, not in the medium galleries.
export const notInGalleries = [
  'awardceremonyphoto_betweenus_20260420',
  'galleryselfie_21_20260206',
  'acrylicpaintingzoomout_21_20251019',
];

// ── Sculpture: pieces and processes ────────────────────────────────────────────
// One part of the Sculpture page per piece or process, shown newest first.
// `series` is the last word of the file names before the date, e.g.
// pouringmetal_aluminumcast_… → aluminumcast.
//   kind 'steps': numbered steps, oldest photo first (casting processes)
//   kind 'views': several angles of one finished piece
// The captions are first drafts written from the file names: please correct
// them in your own words.
export const sculptureSeries = [
  {
    series: 'faceclaysculpt',
    kind: 'views',
    title: 'Clay head',
    intro: 'One sculpted clay head, seen from five angles.',
    captions: {},
  },
  {
    series: 'aluminumcast',
    kind: 'steps',
    title: 'Aluminum casting: mushroom stump',
    intro:
      'A foam model is buried in sand and replaced by molten aluminum, which burns the foam away as it fills the space.',
    captions: {
      foammodel_aluminumcast_20250910: 'The form is carved in foam.',
      foamandwaxmodel_aluminumcast_20250915: 'Wax details are added to the foam model.',
      modelwithfluandvents_aluminumcast_20250922:
        'A pour channel and vents are attached so the metal can flow in and the gases can escape.',
      pouringmetal_aluminumcast_20250924: 'Molten aluminum is poured into the packed mold.',
      freshpour_aluminumcast_20250929: 'The fresh cast, straight out of the sand.',
      cleanedup_aluminumcast_20251208: 'The finished piece: channels cut away and the surface cleaned up.',
    },
  },
  {
    series: 'aluminumtilecast',
    kind: 'steps',
    title: 'Aluminum casting: carved sand tile',
    intro: 'A design carved straight into a block of casting sand becomes its own mold.',
    captions: {
      sandblockcarving_aluminumtilecast_20251018: 'The design is carved into a block of sand.',
      freshpour_aluminumtilecast_20251022: 'The poured aluminum tile.',
    },
  },
  {
    series: 'bronzecast',
    kind: 'steps',
    title: 'Bronze casting: lost wax',
    intro:
      'A wax sculpture is coated in a ceramic shell; the wax is melted out and bronze is poured in its place.',
    captions: {
      sketch_bronzecast_20251029: 'The first sketch.',
      alginatemoldofmyface_bronzecast_20251105: 'An alginate mold of my own face.',
      waxpour_bronzecast_20251105: 'Wax is poured into the mold.',
      fullwaxsculpture_bronzecast_20251119: 'The complete wax sculpture.',
      waxfairydetailshot_bronzecast_20251119: 'Detail of the wax fairy.',
      readyforslipcast_bronzecast_20251124: 'Ready to be coated in ceramic slip.',
      slipcast_bronzecast_20251201: 'The first coats of the ceramic shell.',
      slipcastreinforcedwithwire_bronzecast_20251203: 'The shell, reinforced with wire.',
    },
  },
];

// ── Settings for `npm run sync` ─────────────────────────────────────────────
export const syncSettings = {
  // Rows with nothing in "Show on site": true = show them for now,
  // false = only show rows marked "yes".
  showUnmarked: true,
  // Largest size (in pixels, longest side) kept for each image. The site then
  // makes smaller versions automatically for phones and thumbnails.
  maxSize: 2000,
};
