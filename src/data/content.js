/* ═══════════════════════════════════════════════════════════
   All the words, links and photos on the homepage live here.
   Change this file to update the site; the components read from it.
   ═══════════════════════════════════════════════════════════ */

/* Unsplash placeholder photos (free Unsplash License).
   Swap any of these for your own photos later: put files in /public/images and use '/images/name.jpg'. */
const U = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

/* Real photos from the Dreamz shows live in src/assets/shows (p01.jpg ... p18.jpg). */
const _shows = import.meta.glob('../assets/shows/*.jpg', { eager: true, import: 'default' });
export const SHOW = Object.fromEntries(Object.entries(_shows).map(([k, v]) => [Number(k.match(/p(\d+)\.jpg$/)[1]), v]));

export const IMG = {
  runwayBackstage: SHOW[9],
  runwayGroup: SHOW[1],
  runwayWhite: SHOW[4],
  filmmaker: SHOW[14],
  cinemaRig: SHOW[13],
  cinemaCamera: SHOW[15],
  makeupArtist: SHOW[6],
  makeupBrushes: SHOW[17],
  tiara: SHOW[18],
  stage: SHOW[2],
  studioLights: SHOW[15],
  spotlight: SHOW[12],
  portraitMono: SHOW[12],
  portraitBlazer: SHOW[16],
  editorial: SHOW[10],
};

export const BRAND = {
  name: 'Dreamz Production House',
  short: 'Dreamz',
  since: 2015,
  city: 'New Delhi',
  phones: [
    { display: '+91 72481 11136', tel: '+917248111136' },
    { display: '+91 72481 11146', tel: '+917248111146' },
  ],
  whatsapp: '918433155448',
  email: '', // add your email here, e.g. 'hello@dreamzproductionhouse.com' — the form then also offers email
  address: 'C-79 Basement, Shivalik Colony, Malviya Nagar, New Delhi 110017',
  modelRegister: 'https://www.dreamzproductionhouse.com/registration',
  showreel: '', // add a video file path (e.g. '/videos/showreel.mp4') to play it in the hero
  socials: [
    { name: 'Instagram', href: 'https://www.instagram.com/dreamzproductionhouse_/' },
    { name: 'Facebook', href: 'https://www.facebook.com/dreamzproductionhouse' },
    { name: 'YouTube', href: 'https://www.youtube.com/channel/UCfaL-e9QkEGaDUjFvw7rBBw' },
    { name: 'X', href: 'https://twitter.com/dreamz_pr_house' },
  ],
};

export const waLink = (text = '') =>
  `https://wa.me/${BRAND.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const NAV = [
  { label: 'Home', id: 'top' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Shows', id: 'shows' },
  { label: 'Contact', id: 'contact' },
];

export const HERO_SLIDES = [IMG.runwayWhite, IMG.filmmaker, IMG.spotlight, IMG.runwayGroup];

/* Stats. Years and seasons are real; PROJECTS and TALENTS are placeholders — put in your real numbers. */
export const STATS = [
  { value: 120, suffix: '+', label: 'Projects', note: 'placeholder' },
  { value: 13, suffix: '', label: 'Show seasons' },
  { value: 2500, suffix: '+', label: 'Talents', note: 'placeholder' },
  { value: new Date().getFullYear() - 2015, suffix: '', label: 'Years' },
];

export const DIVISIONS = [
  {
    id: 'dubai-beauty-school',
    title: 'Dubai Beauty School',
    kicker: 'Academy',
    text: 'Professional beauty, makeup, hairstyling and grooming academy in Dubai.',
    tags: ['Makeup', 'Hairstyling', 'Grooming', 'Certification'],
    img: IMG.makeupArtist,
    img2: IMG.makeupBrushes,
  },
  {
    id: 'movie-production',
    title: 'Movie Production',
    kicker: 'Cinema',
    text: 'Feature film production, direction, cinematography and post-production.',
    tags: ['Direction', 'Cinematography', 'Post-production'],
    img: IMG.filmmaker,
    img2: IMG.cinemaRig,
  },
  {
    id: 'fashion-show',
    title: 'Fashion Show',
    kicker: 'Runway',
    text: 'Large-scale runway productions, designer showcases, choreography and backstage management.',
    tags: ['Runway', 'Designers', 'Choreography', 'Backstage'],
    img: IMG.runwayGroup,
    img2: IMG.runwayBackstage,
  },
  {
    id: 'beauty-pageants',
    title: 'Beauty Pageants',
    kicker: 'Crowns',
    text: 'National and international pageant curation, grooming and live event production.',
    tags: ['Curation', 'Grooming', 'Live events'],
    img: IMG.tiara,
    img2: IMG.stage,
  },
  {
    id: 'webseries',
    title: 'Webseries',
    kicker: 'Streaming',
    text: 'Original OTT web series development, production and digital distribution.',
    tags: ['Development', 'Production', 'OTT distribution'],
    img: IMG.cinemaCamera,
    img2: IMG.spotlight,
  },
  {
    id: 'casting',
    title: 'Casting',
    kicker: 'Talent',
    text: 'Talent scouting, auditions, model and actor management, and casting calls.',
    tags: ['Scouting', 'Auditions', 'Talent management'],
    img: IMG.portraitMono,
    img2: IMG.portraitBlazer,
  },
  {
    id: 'ad-making',
    title: 'Ad - Making',
    kicker: 'Commercials',
    text: 'Commercial ad films, brand campaigns, product shoots and digital commercials.',
    tags: ['Ad films', 'Campaigns', 'Product shoots'],
    img: IMG.studioLights,
    img2: IMG.editorial,
  },
];

/* Flagship shows from the current Dreamz website. Photos are placeholders. */
export const WORKS = [
  { title: 'Mr & Miss India Super Model', meta: 'Season 13', type: 'Pageant', img: IMG.stage, size: 'tall' },
  { title: 'Bharat Designer Show', meta: 'Season 04 · Mumbai', type: 'Runway', img: IMG.runwayGroup, size: 'wide' },
  { title: 'Mrs India Universal', meta: 'Season 13', type: 'Pageant', img: IMG.tiara, size: 'tall' },
  { title: 'Feature films', meta: 'Movie Production', type: 'Film', img: IMG.cinemaRig, size: 'wide' },
  { title: 'Mr, Miss & Mrs Meerut', meta: 'Season 7', type: 'Pageant', img: IMG.portraitBlazer, size: 'tall' },
  { title: 'Backstage moments', meta: 'Fashion Show', type: 'Runway', img: IMG.runwayBackstage, size: 'tall' },
  { title: 'Brand campaigns', meta: 'Ad - Making', type: 'Commercial', img: IMG.editorial, size: 'wide' },
];

export const PROCESS = [
  { title: 'Concept', text: 'We shape the idea, the look and the plan with you.' },
  { title: 'Casting & Prep', text: 'Faces, crew, locations, fittings and rehearsals lined up.' },
  { title: 'Production', text: 'The shoot or the show, run calmly and on time.' },
  { title: 'Launch', text: 'Edit, delivery, premiere, telecast or campaign roll-out.' },
];

/* poster photos for each division (swap the numbers to change a photo) */
const _D = Object.fromEntries(DIVISIONS.map((d) => [d.id, d]));
Object.assign(_D['movie-production'], { img: SHOW[14], img2: SHOW[9] });
Object.assign(_D['fashion-show'], { img: SHOW[5], img2: SHOW[1] });
Object.assign(_D['beauty-pageants'], { img: SHOW[18], img2: SHOW[10] });
Object.assign(_D['webseries'], { img: SHOW[13], img2: SHOW[7] });
Object.assign(_D['casting'], { img: SHOW[12], img2: SHOW[16] });
Object.assign(_D['ad-making'], { img: SHOW[15], img2: SHOW[3] });

/* Bharat Designer Show seasons (dates confirmed by the client) */
export const SEASONS = [
  { no: '01', city: 'Noida Film City', when: '10–12 January 2025', line: 'The first runway. Established and emerging designers on one stage, with Dubai Beauty School on makeup.', imgs: [5, 16, 9] },
  { no: '02', city: 'Noida Film City', when: '3–5 October 2025', line: 'An all-white theme, and India\u2019s first pre-bidding format: designers chose their own models.', imgs: [4, 6, 18] },
  { no: '03', city: 'New Delhi', when: '1–4 October 2026', line: 'Four days, no fixed theme and complete creative freedom, with actors and pageant winners on the ramp.', imgs: [10, 12, 14] },
  { no: '04', city: 'Mumbai', when: 'Coming in April', line: 'The show moves to Mumbai. Designers, models and partners can register interest now.', upcoming: true },
];
export const OTHER_SHOWS = [
  ['Mr & Miss India Super Model', 'Season 13'],
  ['Mrs India Universal', 'Season 13'],
  ['Mr, Miss & Mrs Meerut', 'Season 7'],
  ['Mr, Mrs & Miss India Supermodel', '2021'],
  ['India Super Model Hunt', '2019 · semi grand finale'],
];
