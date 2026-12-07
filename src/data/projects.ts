export type TrackId =
  | 'ui-layouts'
  | 'dom-projects'
  | 'logic-apps'
  | 'advanced-ui';

export type FilterId = 'all' | 'featured' | TrackId;

export interface SourceFileSpec {
  label: string;
  path: string;
  language: 'html' | 'css' | 'javascript';
}

export type StageVisualKind =
  | 'screenshot'
  | 'photo'
  | 'shoe-studio'
  | 'apple-store'
  | 'countdown'
  | 'carousel'
  | 'booklist'
  | 'minesweeper';

export interface ProjectEntry {
  id: string;
  index: number;
  title: string;
  track: TrackId;
  trackLabel: string;
  featured: boolean;
  summary: string;
  tags: string[];
  entryPath: string;
  previewImage?: string;
  stageKind: StageVisualKind;
  sourceFiles: SourceFileSpec[];
  repairsApplied?: string;
}

export interface TrackMeta {
  id: TrackId;
  number: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const TRACKS: TrackMeta[] = [
  {
    id: 'ui-layouts',
    number: '01',
    label: 'UI Layouts',
    shortLabel: 'UI Layouts',
    description:
      'Responsive landing pages, flexbox/grid compositions, glassmorphism, and parallax layouts.',
  },
  {
    id: 'dom-projects',
    number: '02',
    label: 'DOM Projects',
    shortLabel: 'DOM Projects',
    description:
      'Event-driven sliders, live countdown timers, interactive games, and scroll animations.',
  },
  {
    id: 'logic-apps',
    number: '03',
    label: 'Logic Apps',
    shortLabel: 'Logic Apps',
    description:
      'State-heavy utilities and mini-games covering recursion, filtering, and localStorage persistence.',
  },
  {
    id: 'advanced-ui',
    number: '04',
    label: 'Advanced UI',
    shortLabel: 'Advanced UI',
    description:
      'Multi-section corporate clones, responsive grid systems, and personal portfolio architecture.',
  },
];

export const PROJECTS: ProjectEntry[] = [
  // ── 01 UI LAYOUTS (13) ──
  {
    id: 'responsive-flex-layout',
    index: 1,
    title: 'Loruki Cloud Hosting',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: true,
    summary: '4-stage cloud platform with streaming CLI simulator, vCPU/RAM resource calculator, runnable SDK sandbox, and Deploy Wizard.',
    tags: ['4-Stage Cloud', 'CLI & SDK Sandbox', 'Deploy Wizard'],
    entryPath: '/demos/01-ui-layouts/responsive-flex-layout/index.html',
    previewImage: '/demos/01-ui-layouts/responsive-flex-layout/Screenshot%20(94).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/responsive-flex-layout/index.html', language: 'html' },
      { label: 'features.html', path: '01-ui-layouts/responsive-flex-layout/features.html', language: 'html' },
      { label: 'docs.html', path: '01-ui-layouts/responsive-flex-layout/docs.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/responsive-flex-layout/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/responsive-flex-layout/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 4-stage cloud workflow persisted in localStorage: streaming CLI + 5-region latency tester, resource pricing sliders, Node/Python/Go/Rust API sandbox, and cross-page Deploy Wizard.',
  },
  {
    id: 'acme-agency-landing',
    index: 2,
    title: 'Acme Digital Studio',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-page digital agency workflow linking filterable case studies to an interactive Scope Estimator and live SOW Proposal Generator.',
    tags: ['3-Stage Agency', 'Scope Estimator', 'SOW Generator'],
    entryPath: '/demos/01-ui-layouts/acme-agency-landing/index.html',
    previewImage: '/demos/01-ui-layouts/acme-agency-landing/images/2.png',
    stageKind: 'photo',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/acme-agency-landing/index.html', language: 'html' },
      { label: 'about.html', path: '01-ui-layouts/acme-agency-landing/about.html', language: 'html' },
      { label: 'services.html', path: '01-ui-layouts/acme-agency-landing/services.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/acme-agency-landing/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/acme-agency-landing/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Engineered 3-page stateful pipeline: filterable case-study work, deliverables/urgency/squad estimator with live sprint roadmap, and pre-filled SOW proposal generator.',
  },
  {
    id: 'acme-product-landing',
    index: 3,
    title: 'myTunes Spatial Ecosystem',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage spatial media hub with device tier comparison, Web Audio synth deck & queue manager, and Gift Card Redemption simulator.',
    tags: ['Web Audio Deck', 'Queue & EQ', 'Gift Redeemer'],
    entryPath: '/demos/01-ui-layouts/acme-product-landing/index.html',
    previewImage: '/demos/01-ui-layouts/acme-product-landing/Screenshot%20(74).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/acme-product-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/acme-product-landing/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/acme-product-landing/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage ecosystem: Desktop/Mobile/Spatial comparison, multi-track Web Audio player with Canvas spectrum & reorderable queue, and Gift Card designer + wallet redemption.',
  },
  {
    id: 'acrylic-art-gallery',
    index: 4,
    title: 'Curated Acrylic Gallery',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage gallery with style/size filters, Wall-Scale & Frame Preview Studio, and printable Digital Certificate of Authenticity.',
    tags: ['Wall-Scale Studio', 'Float Frames', 'Digital COA'],
    entryPath: '/demos/01-ui-layouts/acrylic-art-gallery/index.html',
    previewImage: '/demos/01-ui-layouts/acrylic-art-gallery/Screenshot%20(91).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/acrylic-art-gallery/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/acrylic-art-gallery/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/acrylic-art-gallery/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage collector flow: filterable 7-piece exhibition, interactive wall-tone/lighting/float-frame studio, and numbered Digital COA ledger persisted in localStorage.',
  },
  {
    id: 'apple-product-landing',
    index: 5,
    title: 'Rex Store India Flagship',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: true,
    summary: '4-stage flagship hardware store with 3-device Spec Matrix, trade-in/EMI configurator, 18% IGST bag, and printable GST invoice.',
    tags: ['4-Stage Commerce', 'Spec Matrix', 'GST Invoice'],
    entryPath: '/demos/01-ui-layouts/apple-product-landing/index.html',
    stageKind: 'apple-store',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/apple-product-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/apple-product-landing/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/apple-product-landing/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Rebuilt into 4-stage India commerce app: catalog + comparison matrix, finish/storage/AppleCare+/trade-in configurator, pincode/promo IGST bag, and 3-step printable GST invoice.',
  },
  {
    id: 'beach-travel-landing',
    index: 6,
    title: 'The River Coastal Retreat',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage coastal retreat with seasonal tide/weather guide, itemized Villa & Expedition Builder, and printable saved Itinerary.',
    tags: ['Tide Guide', 'Villa Builder', 'Saved Itinerary'],
    entryPath: '/demos/01-ui-layouts/beach-travel-landing/index.html',
    previewImage: '/demos/01-ui-layouts/beach-travel-landing/img/showcase.jpg',
    stageKind: 'photo',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/beach-travel-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/beach-travel-landing/css/style.css', language: 'css' },
      { label: 'app.js', path: '01-ui-layouts/beach-travel-landing/js/app.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage coastal journey: seasonal tide/visibility widget, date/villa/excursion tariff calculator with eco levy, and printable day-by-day itinerary stored in localStorage.',
  },
  {
    id: 'blur-landing-page',
    index: 7,
    title: 'Roshan Media Optical Focus',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage production studio with optical lens hero modes, filterable cinema reels & gear specs, and instant Shoot Booking Wizard.',
    tags: ['Optical Modes', 'Cinema Gear', 'Quote Wizard'],
    entryPath: '/demos/01-ui-layouts/blur-landing-page/index.html',
    previewImage: '/demos/01-ui-layouts/blur-landing-page/Screenshot%20(73).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/blur-landing-page/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/blur-landing-page/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/blur-landing-page/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Upgraded to 3-stage studio app: Hover/Sharp/Bokeh aperture telemetry hero, filterable production reels with camera/lens specs, and instant shoot quote & call sheet wizard.',
  },
  {
    id: 'netflix-landing',
    index: 8,
    title: 'StreamVault 2026 Streaming',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage streaming platform with multi-currency 4K plans, genre-filterable Canvas trailer deck, My List, and 3-step onboarding.',
    tags: ['Multi-Currency', 'Canvas Trailer', '3-Step Onboard'],
    entryPath: '/demos/01-ui-layouts/netflix-landing/index.html',
    previewImage: '/demos/01-ui-layouts/netflix-landing/Screenshot%20(68).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/netflix-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/netflix-landing/CSS/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/netflix-landing/Js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage streaming flow: INR/USD/EUR/GBP plan matrix, genre-filtered catalog + Canvas/Web Audio trailer scrubber + persistent My List, and 3-step member onboarding.',
  },
  {
    id: 'parallax-landing',
    index: 9,
    title: 'Streamline Depth Parallax',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage storytelling showcase with reduced-motion-safe parallax, Chapter Rail, Canvas Showreel scrubber, and Dossier export.',
    tags: ['Chapter Rail', 'Showreel Scrubber', 'Paper Switch'],
    entryPath: '/demos/01-ui-layouts/parallax-landing/index.html',
    previewImage: '/demos/01-ui-layouts/parallax-landing/Screenshot%20(85).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/parallax-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/parallax-landing/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/parallax-landing/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Upgraded with reduced-motion-safe multi-layer parallax calibration, IntersectionObserver Chapter Rail, 3-reel Canvas + Web Audio scrubber, Light/Dark paper toggle, and Dossier export.',
  },
  {
    id: 'parallax-multi-section',
    index: 10,
    title: 'Spatial Architecture Monograph',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage architectural reader with Chapter Progress Rail, 6-plate scrubber + Spec Drawer, Light/Dark paper, and Edition Manifest.',
    tags: ['Plate Scrubber', 'Spec Drawer', 'Monograph Reader'],
    entryPath: '/demos/01-ui-layouts/parallax-multi-section/index.html',
    previewImage: '/demos/01-ui-layouts/parallax-multi-section/Screenshot%20(84).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/parallax-multi-section/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/parallax-multi-section/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/parallax-multi-section/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage monograph reader: fixed-parallax chapters with IntersectionObserver rail, 6-plate interactive archive & elevation spec drawer, paper/type toggles, and downloadable Edition Manifest.',
  },
  {
    id: 'phono-product-landing',
    index: 11,
    title: 'Phono Studio One Audio',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: true,
    summary: '3-stage audio flagship with 360° colorway viewer, real-time 3-band Web Audio EQ & ANC lab, and custom laser engraving.',
    tags: ['Web Audio DSP', 'ANC Simulator', 'Laser Engraving'],
    entryPath: '/demos/01-ui-layouts/phono-product-landing/dist/index.html',
    previewImage: '/demos/01-ui-layouts/phono-product-landing/dist/Screenshot%20(97).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/phono-product-landing/dist/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/phono-product-landing/dist/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/phono-product-landing/dist/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Engineered 3-stage flagship: 4-angle studio viewer, live BiquadFilterNode 3-band EQ + ANC simulator + AnalyserNode FFT canvas, and live laser-engraved earcup pre-order flow.',
  },
  {
    id: 'pluralsight-homepage',
    index: 12,
    title: 'Sluralpright Developer Portal',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '2-stage developer portal transitioning from entropy-checked Auth & SSO into a live Skill IQ Quiz and Course Progress Dashboard.',
    tags: ['Auth + SSO', 'Skill IQ Quiz', 'Course Tracker'],
    entryPath: '/demos/01-ui-layouts/pluralsight-homepage/index.html',
    previewImage: '/demos/01-ui-layouts/pluralsight-homepage/Screenshot%20(67).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/pluralsight-homepage/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/pluralsight-homepage/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/pluralsight-homepage/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 2-stage stateful portal: Sign In/Sign Up/SSO with Shannon entropy meter & 1-click demo autofill unlocking a persisted Skill Path Tracker and 5-question Skill IQ diagnostic.',
  },
  {
    id: 'shoe-store-landing',
    index: 13,
    title: 'AERO-X 3D Sneaker Studio',
    track: 'ui-layouts',
    trackLabel: 'UI Layouts',
    featured: false,
    summary: '3-stage sneaker studio with cursor-tracking 3D tilt, US/UK/EU fit & midsole telemetry customizer, and promo reservation bag.',
    tags: ['3D Tilt Studio', 'Fit & Cushion Lab', 'Promo Checkout'],
    entryPath: '/demos/01-ui-layouts/shoe-store-landing/index.html',
    previewImage: '/demos/01-ui-layouts/shoe-store-landing/img/green.webp',
    stageKind: 'shoe-studio',
    sourceFiles: [
      { label: 'index.html', path: '01-ui-layouts/shoe-store-landing/index.html', language: 'html' },
      { label: 'style.css', path: '01-ui-layouts/shoe-store-landing/css/style.css', language: 'css' },
      { label: 'main.js', path: '01-ui-layouts/shoe-store-landing/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Upgraded to 3-stage sneaker studio: pointer 3D tilt & colorway switcher, US/UK/EU size converter + midsole density telemetry, and size-locked Quick-Bag with promo codes.',
  },

  // ── 02 DOM PROJECTS (6) ──
  {
    id: 'event-countdown-timer',
    index: 14,
    title: 'DevConnect Event Command Center',
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage countdown hub with multi-event radar, 5-timezone sync, 3D flip digits, Canvas particles, Focus Mode, and .ics calendar export.',
    tags: ['3-Stage Radar', '3D Flip + .ics', '5 Timezones'],
    entryPath: '/demos/02-dom-projects/event-countdown-timer/index.html',
    previewImage: '/demos/02-dom-projects/event-countdown-timer/img/esther-tuttle-9t_VEOBuU5s-unsplash.jpg',
    stageKind: 'countdown',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/event-countdown-timer/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/event-countdown-timer/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/event-countdown-timer/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage command center: multi-event radar with IST/UTC/EST/PST/JST conversion, 3D flip digits + Canvas starfield + Focus Mode (F), and localStorage Custom Event Builder with .ics export.',
  },
  {
    id: 'image-carousel-slider',
    index: 15,
    title: 'Global Travel 3D Coverflow Atlas',
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage 3D coverflow atlas with dynamic ambient color syncing, Destination Field Guide drawer, and Multi-Stop Trip Budget Planner.',
    tags: ['3D Coverflow', 'Field Guide', 'Trip Planner'],
    entryPath: '/demos/02-dom-projects/image-carousel-slider/index.html',
    stageKind: 'carousel',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/image-carousel-slider/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/image-carousel-slider/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/image-carousel-slider/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage travel atlas: zero-dependency 3D perspective coverflow with bespoke SVG destination plates, seasonal Field Guide drawer, and persistent multi-stop trip budget planner with .txt export.',
  },
  {
    id: 'marvel-slider',
    index: 16,
    title: 'Multiverse Hero Dossier & Squad',
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage diagonal clip-path slider with per-hero ambient accents, Power-Grid Dossier drawer, and 3-Hero Strike Squad Synergy Builder.',
    tags: ['Clip-Path Mask', 'Power Dossier', 'Squad Synergy'],
    entryPath: '/demos/02-dom-projects/marvel-slider/index.html',
    previewImage: '/demos/02-dom-projects/marvel-slider/Screenshot%20(86).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/marvel-slider/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/marvel-slider/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/marvel-slider/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage multiverse suite: diagonal split-mask hero slider with Web Audio swooshes, Power-Grid Dossier drawer, and persistent 3-hero Strike Squad Synergy & Role Balance Calculator.',
  },
  {
    id: 'rock-paper-scissors-game',
    index: 17,
    title: 'Tactical RPS Duel Arena',
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage arcade duel arena with Best-of-3/5/Endless modes, Markov Pattern-Reader AI, 3-2-1 SVG hand shake, streaks, and Leaderboard.',
    tags: ['Markov AI', 'Streak ×5', 'Telemetry Vault'],
    entryPath: '/demos/02-dom-projects/rock-paper-scissors-game/index.html',
    previewImage: '/demos/02-dom-projects/rock-paper-scissors-game/Screenshot%20(118).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/rock-paper-scissors-game/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/rock-paper-scissors-game/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/rock-paper-scissors-game/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage arena: Best-of-3/5/Endless + Random/Markov/Counter-Bot AI, animated 3-2-1 SVG hands with Web Audio SFX & ×1–×5 streaks (R/P/S/M/L), and persistent Telemetry & Leaderboard drawer.',
  },
  {
    id: 'scroll-animation-effects',
    index: 18,
    title: 'Expanding Creator Network Studio',
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage spring-eased creator showcase with category filters, Media Kit & Rate Card drawer, and Campaign Roster Budget Calculator.',
    tags: ['Spring Flex', 'Media Kit', 'Roster Builder'],
    entryPath: '/demos/02-dom-projects/scroll-animation-effects/index.html',
    previewImage: '/demos/02-dom-projects/scroll-animation-effects/Screenshot%20(62).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/scroll-animation-effects/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/scroll-animation-effects/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/scroll-animation-effects/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage creator studio: cubic-bezier expanding panels with category filters & Web Audio snaps, Media Kit & Rate Card drawer with handle copy, and persistent Campaign Roster shortlist + brief export.',
  },
  {
    id: 'scroll-image-gallery',
    index: 19,
    title: "Rex's Editography Darkroom",
    track: 'dom-projects',
    trackLabel: 'DOM Projects',
    featured: false,
    summary: '3-stage darkroom gallery with genre/focal filters, EXIF + Before/After Grade slider + Print Estimator drawer, and shutter-SFX Lightbox.',
    tags: ['Before/After LUT', 'Print Quote', 'Keyboard Lightbox'],
    entryPath: '/demos/02-dom-projects/scroll-image-gallery/index.html',
    previewImage: '/demos/02-dom-projects/scroll-image-gallery/Screenshot%20(66).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '02-dom-projects/scroll-image-gallery/index.html', language: 'html' },
      { label: 'style.css', path: '02-dom-projects/scroll-image-gallery/css/style.css', language: 'css' },
      { label: 'main.js', path: '02-dom-projects/scroll-image-gallery/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage darkroom: masonry gallery with genre & focal-length filters, EXIF/LUT hex swatches + interactive Before/After grade slider + Fine-Art Print quote drawer, and fullscreen lightbox (←/→/Esc/I).',
  },

  // ── 03 LOGIC APPS (4) ──
  {
    id: 'minesweeper-js-game',
    index: 20,
    title: 'Tactical Minesweeper Pro',
    track: 'logic-apps',
    trackLabel: 'Logic Apps',
    featured: true,
    summary: '3-stage tactical puzzle with Custom grid + Mulberry32 deterministic seeds, ripple reveal, Canvas blast particles, 3-hint Scanner, and 3BV stats.',
    tags: ['Seeded Boards', '3-Hint Scanner', '3BV Telemetry'],
    entryPath: '/demos/03-logic-apps/minesweeper-js-game/index.html',
    stageKind: 'minesweeper',
    sourceFiles: [
      { label: 'index.html', path: '03-logic-apps/minesweeper-js-game/index.html', language: 'html' },
      { label: 'style.css', path: '03-logic-apps/minesweeper-js-game/css/style.css', language: 'css' },
      { label: 'main.js', path: '03-logic-apps/minesweeper-js-game/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage Minesweeper Pro: custom grid & shareable deterministic seeds, Web Audio SFX + Canvas detonation FX + Chord Reveal + 3-hint Tactical Scanner (H), and persistent 3BV/clicks-per-sec Records Vault.',
  },
  {
    id: 'password-generator-app',
    index: 21,
    title: 'KeyForge Cryptographic Suite',
    track: 'logic-apps',
    trackLabel: 'Logic Apps',
    featured: true,
    summary: '3-stage CSPRNG & Diceware passphrase generator with Shannon entropy + GPU crack-time analyzer and 15s auto-clearing Session Vault.',
    tags: ['CSPRNG + Diceware', 'Entropy Audit', '15s Auto-Clear'],
    entryPath: '/demos/03-logic-apps/password-generator-app/index.html',
    previewImage: '/demos/03-logic-apps/password-generator-app/Screenshot%20(105).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '03-logic-apps/password-generator-app/index.html', language: 'html' },
      { label: 'style.css', path: '03-logic-apps/password-generator-app/css/style.css', language: 'css' },
      { label: 'main.js', path: '03-logic-apps/password-generator-app/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage crypto suite: Web Crypto random + Diceware passphrase modes with mechanical ticks, live Shannon entropy & 100B/s GPU crack-time + weak-pattern audit, and searchable JSON-exportable vault with 15s clipboard clear.',
  },
  {
    id: 'auth-ui-localstorage',
    index: 22,
    title: 'Frost Pages Reading OS',
    track: 'logic-apps',
    trackLabel: 'Logic Apps',
    featured: false,
    summary: '3-stage reading tracker with Grid/Table views, +15pp quick log, Page-Log & ETA Inspector drawer, Annual Goal modal, Undo toast, and JSON sync.',
    tags: ['Grid / Table OS', 'Completion ETA', 'Undo + JSON'],
    entryPath: '/demos/03-logic-apps/auth-ui-localstorage/index.html',
    stageKind: 'booklist',
    sourceFiles: [
      { label: 'index.html', path: '03-logic-apps/auth-ui-localstorage/index.html', language: 'html' },
      { label: 'style.css', path: '03-logic-apps/auth-ui-localstorage/css/style.css', language: 'css' },
      { label: 'main.js', path: '03-logic-apps/auth-ui-localstorage/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage Reading OS: Grid/Table switcher with status tabs & quick page logging, Book Inspector drawer with star ratings & completion ETA, Annual Goal modal, 5s Undo-Delete toast, and FileReader JSON backup.',
  },
  {
    id: 'contacts-manager-app',
    index: 23,
    title: 'Pulse CRM Contact OS',
    track: 'logic-apps',
    trackLabel: 'Logic Apps',
    featured: false,
    summary: '3-stage CRM directory with A–Z rail, <mark> search highlighting, Activity Timeline + .vcf vCard export, bulk actions, and CSV/JSON backup.',
    tags: ['Activity Timeline', 'vCard .vcf', 'Bulk + CSV'],
    entryPath: '/demos/03-logic-apps/contacts-manager-app/index.html',
    previewImage: '/demos/03-logic-apps/contacts-manager-app/Screenshot%20(93).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '03-logic-apps/contacts-manager-app/index.html', language: 'html' },
      { label: 'style.css', path: '03-logic-apps/contacts-manager-app/css/style.css', language: 'css' },
      { label: 'main.js', path: '03-logic-apps/contacts-manager-app/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage Pulse CRM: A–Z quick-jump & safe <mark> search highlighting, Contact Profile + Activity Timeline drawer with 1-click .vcf vCard export, and multi-select bulk tag/delete with 5s Undo + CSV/JSON export.',
  },

  // ── 04 ADVANCED UI (4) ──
  {
    id: 'microsoft-homepage-clone',
    index: 24,
    title: 'Microsoft Fluent 2 Flagship',
    track: 'advanced-ui',
    trackLabel: 'Advanced UI',
    featured: true,
    summary: '4-stage Fluent 2 storefront with Mica mega-menu, ⌘K Search + 3-Device Spec Compare, Surface Configurator, and Enterprise -8% Checkout.',
    tags: ['4-Stage Fluent 2', 'Spec Compare', 'Enterprise Bag'],
    entryPath: '/demos/04-advanced-ui/microsoft-homepage-clone/index.html',
    previewImage: '/demos/04-advanced-ui/microsoft-homepage-clone/Screenshot%20(69).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '04-advanced-ui/microsoft-homepage-clone/index.html', language: 'html' },
      { label: 'style.css', path: '04-advanced-ui/microsoft-homepage-clone/css/style.css', language: 'css' },
      { label: 'main.js', path: '04-advanced-ui/microsoft-homepage-clone/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 4-stage Fluent 2 storefront: Mica header + 4-column Mega-Menu + auto-progress carousel, ⌘K Search & 3-device Spec Compare modal, Surface/Copilot+ Configurator drawer, and Personal/Enterprise (-8%) bag checkout.',
  },
  {
    id: 'personal-portfolio-v1',
    index: 25,
    title: 'Rex Roshan Interactive Portfolio',
    track: 'advanced-ui',
    trackLabel: 'Advanced UI',
    featured: true,
    summary: '3-stage developer portfolio with magnetic buttons, stack filter, Case-Study Dossier modal, and Scoped Project Inquiry receipt generator.',
    tags: ['Magnetic UI', 'Case Dossiers', 'Scoped Inquiry'],
    entryPath: '/demos/04-advanced-ui/personal-portfolio-v1/index.html',
    previewImage: '/demos/04-advanced-ui/personal-portfolio-v1/Screenshot%20(101).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '04-advanced-ui/personal-portfolio-v1/index.html', language: 'html' },
      { label: 'style.css', path: '04-advanced-ui/personal-portfolio-v1/css/style.css', language: 'css' },
      { label: 'main.js', path: '04-advanced-ui/personal-portfolio-v1/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage interactive portfolio: Dark/Light theme + magnetic physics + Web Audio clicks, React/TypeScript/WebGL/Automation filter + Case-Study Dossier modal, and persistent Scoped Inquiry receipt drawer.',
  },
  {
    id: 'lume-modern-website',
    index: 26,
    title: 'AppTheme Product Studio',
    track: 'advanced-ui',
    trackLabel: 'Advanced UI',
    featured: false,
    summary: '4-page stateful product studio linking an interactive Product Tour to a Monthly/Annual Plan Configurator and Printable Kickoff Dossier.',
    tags: ['4-Page Pipeline', 'Spec Drawer', 'Kickoff Receipt'],
    entryPath: '/demos/04-advanced-ui/lume-modern-website/index.html',
    previewImage: '/demos/04-advanced-ui/lume-modern-website/img/bg-1.jpg',
    stageKind: 'photo',
    sourceFiles: [
      { label: 'index.html', path: '04-advanced-ui/lume-modern-website/index.html', language: 'html' },
      { label: 'about.html', path: '04-advanced-ui/lume-modern-website/about.html', language: 'html' },
      { label: 'services.html', path: '04-advanced-ui/lume-modern-website/services.html', language: 'html' },
      { label: 'contact.html', path: '04-advanced-ui/lume-modern-website/contact.html', language: 'html' },
      { label: 'style.css', path: '04-advanced-ui/lume-modern-website/css/style.css', language: 'css' },
      { label: 'main.js', path: '04-advanced-ui/lume-modern-website/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 4-page stateful studio pipeline: interactive Product Tour & Studio Benchmarks, Monthly/Annual (-20%) Plan & Sprint Configurator + Spec Drawer, and auto-hydrated Printable Kickoff Receipt persisted in localStorage.',
  },
  {
    id: 'responsive-grid-demo',
    index: 27,
    title: 'GridBizz Digital Agency',
    track: 'advanced-ui',
    trackLabel: 'Advanced UI',
    featured: false,
    summary: '3-stage asymmetric CSS Grid agency with Monthly/Annual billing switcher, Deliverable Drawer, keyboard Lightbox, and Booking Vault.',
    tags: ['Asymmetric Grid', 'Deliverables', 'Booking Vault'],
    entryPath: '/demos/04-advanced-ui/responsive-grid-demo/index.html',
    previewImage: '/demos/04-advanced-ui/responsive-grid-demo/Screenshot%20(92).png',
    stageKind: 'screenshot',
    sourceFiles: [
      { label: 'index.html', path: '04-advanced-ui/responsive-grid-demo/index.html', language: 'html' },
      { label: 'style.css', path: '04-advanced-ui/responsive-grid-demo/css/style.css', language: 'css' },
      { label: 'main.js', path: '04-advanced-ui/responsive-grid-demo/js/main.js', language: 'javascript' },
    ],
    repairsApplied: 'Built 3-stage digital agency app: asymmetric CSS Grid hero with Monthly/Annual (-20%) billing switcher, Deliverable Breakdown drawer + fullscreen keyboard Lightbox, and persistent Retainer Booking modal.',
  },
];

export const REPAIRED_PROJECTS = PROJECTS.filter((p) => Boolean(p.repairsApplied));
