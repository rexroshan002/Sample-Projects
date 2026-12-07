<div align="center">

<img src="./public/og-card.jpg" alt="Frontend Practice Library — Monochrome Editorial Showcase Hub" width="100%" />

<br />
<br />

# Frontend Practice Library

**An interactive showcase hub and live engineering workbench for 26 standalone HTML, CSS, and JavaScript web applications—built with React 19, Vite 8, Tailwind CSS v4, Express 5, and full static GitHub Pages portability.**

🔗 **Live Site:** **[https://rexroshan002.github.io/Sample-Projects/](https://rexroshan002.github.io/Sample-Projects/)**

<p>
  <a href="https://rexroshan002.github.io/Sample-Projects/">
    <img src="https://img.shields.io/badge/Live_Demo-Sample--Projects-2563EB?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo on GitHub Pages" />
  </a>
  <img src="https://img.shields.io/badge/Builds-26_Interactive_Apps-111111?style=for-the-badge" alt="26 Interactive Apps" />
  <img src="https://img.shields.io/badge/Tracks-04_Progressive-111111?style=for-the-badge" alt="4 Progressive Tracks" />
  <img src="https://img.shields.io/badge/React-19.3-111111?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-111111?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.4-111111?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Express-5.3-111111?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-16A34A?style=for-the-badge" alt="MIT License" />
  </a>
</p>

<p>
  <a href="https://rexroshan002.github.io/Sample-Projects/">Live Hub</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-system-architecture">Architecture</a> ·
  <a href="#-interactive-track-explorer">Track Explorer</a> ·
  <a href="#-workbench--keyboard-shortcuts">Shortcuts</a> ·
  <a href="#-design-rules--6-point-craft-audit">Craft Audit</a> ·
  <a href="#-seo-aeo--github-pages-deployment">SEO / AEO &amp; Pages</a> ·
  <a href="https://rexroshan002.github.io/Sample-Projects/llms.txt">llms.txt</a> ·
  <a href="https://rexroshan002.github.io/Sample-Projects/sitemap.xml">sitemap.xml</a>
</p>

</div>

---
<div align="center">

# Frontend Practice Library

**An interactive showcase hub and live engineering workbench for standalone HTML, CSS, and JavaScript web applications—built with React 19, Vite 8, Tailwind CSS v4, Express 5, and full static GitHub Pages support.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2563EB?style=for-the-badge&logo=githubpages&logoColor=white)](https://rexroshan002.github.io/Sample-Projects/)


## Overview

**Frontend Practice Library** transforms a multi-track frontend repository into a unified, calm developer-tool workbench. Every demo runs live inside an interactive viewport frame (**Desktop `100%`**, **Tablet `768px`**, **Mobile `390px`**) alongside a **syntax-highlighted source inspector** and an **automated Design Rules extractor** that parses CSS custom properties, color palettes, typography scales, breakpoints, motion curves, and craft compliance directly from each project's source code.

<details open>
  
<summary><strong>Key Capabilities at a Glance (Click to collapse / expand)</strong></summary>

| Capability | Implementation | Where to Inspect |
| :--- | :--- | :--- |
| **Live Responsive Workbench** | Isolated `<iframe>` stage with `100%` / `768px` / `390px` presets & instant reload | [`src/components/ProjectWorkbench.tsx`](./src/components/ProjectWorkbench.tsx) |
| **Syntax-Highlighted Code Viewer** | Custom tokenizer with line gutters, file tabs, byte/line stats & clipboard copy | [`src/components/SourceCodePanel.tsx`](./src/components/SourceCodePanel.tsx) |
| **Live Design Rules Extractor** | Parses `:root` tokens, hex contrast roles, fluid `clamp()`, `@media` & `@keyframes` | [`src/server/designRulesAnalyzer.ts`](./src/server/designRulesAnalyzer.ts) |
| **Command Palette Launcher** | Global <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> modal + <kbd>/</kbd> search + URL `#project=<id>` deep links | [`src/components/CommandSearchModal.tsx`](./src/components/CommandSearchModal.tsx) |
| **Dual-Mode Hosting (Express + Pages)** | Transparent runtime fallback from `/api/*` to `demos/*` & `static-api/*` JSON | [`src/utils/paths.ts`](./src/utils/paths.ts) |
| **Multi-Stage Interactive Projects** | `localStorage` state persistence, Web Audio API SFX + mute, reduced-motion guards | [`01-ui-layouts`](./01-ui-layouts) · [`02-dom-projects`](./02-dom-projects) · [`03-logic-apps`](./03-logic-apps) · [`04-advanced-ui`](./04-advanced-ui) |
| **SEO & AEO Infrastructure** | Schema.org `@graph` (`WebSite`, `WebApplication`, `FAQPage`), `llms.txt`, `sitemap.xml` | [`public/llms.txt`](./public/llms.txt) · [`public/sitemap.xml`](./public/sitemap.xml) |

</details>

---

## ⚡ Quick Start

<details open>
<summary><strong>Run Locally, Build Static Bundle, or Audit for Launch</strong></summary>

### Prerequisites
- **Node.js** `20+` (CI runs Node `22`)
- **npm** `10+`

### 1. Install & Launch Interactive Workbench (Express + Vite Middleware)

```bash
git clone https://github.com/rexroshan002/Sample-Projects.git
cd Sample-Projects
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser. All project demos mount directly under `/demos/<track>/<project>/`.

### 2. Build & Verify Production / GitHub Pages Static Bundle

```bash
# Typecheck -> Vite build -> Copy demos + precompute static design-rules JSON + sitemap/llms.txt
npm run lint
npm run build

# Run 4-stage pre-launch audit (SEO tags, JSON-LD, relative paths, JS syntax, zero alerts/lorem)
npm run audit:launch
```

### 3. Re-Inject SEO & Schema.org Metadata Across Demo HTML Views

```bash
# Idempotently updates <!-- SEO:START -->...<!-- SEO:END --> across all track HTML pages
npm run seo:inject
```

</details>

---

## 🏗 System Architecture

The application operates seamlessly in **two deployment modes** with zero code divergence:
1. **Dynamic Full-Stack Mode (`npm run dev` / `npm start`)** — Express 5 serves hardened HTTP headers, `/healthz`, `/demos/*`, live `/api/source`, and live `/api/design-rules` analysis alongside the React SPA.
2. **Zero-Backend Static Mode (GitHub Pages `dist/`)** — `scripts/prepare-static-deploy.ts` bundles relative paths (`base: './'`), mirrors all standalone demos into `dist/demos/`, pre-renders per-project JSON specs into `dist/static-api/design-rules/*.json`, and configures `.nojekyll` + `404.html`.

```mermaid
flowchart LR
    User([Browser / Crawler]) --> Hub[React 19 Showcase Hub]
    Hub --> Check{Backend /api available?}

    Check -- "Express 5 Server (dev / prod)" --> API_Src["/api/source?file=..."]
    Check -- "Express 5 Server (dev / prod)" --> API_Rules["/api/design-rules?dir=..."]
    Check -- "Express 5 Server (dev / prod)" --> Express_Demos["/demos/&lt;track&gt;/*"]

    Check -- "GitHub Pages Static Fallback" --> Static_Src["./demos/&lt;track&gt;/*"]
    Check -- "GitHub Pages Static Fallback" --> Static_Rules["./static-api/design-rules/&lt;id&gt;.json"]

    subgraph Multi-Stage Standalone App Pattern
        S1[Stage 1: Discovery / Configurator] --> LS[(localStorage State)]
        LS --> S2[Stage 2: Interactive Engine / Drawer / Lab]
        S2 --> S3[Stage 3: Checkout / Export / Receipt]
        S2 -.-> Audio[Web Audio API SFX + Mute Toggle]
        S1 -.-> A11y[prefers-reduced-motion + ARIA]
    end

    Express_Demos --> S1
    Static_Src --> S1
```

---

## 🧭 Interactive Track Explorer

Expand any track below to launch a **Live Demo** directly on GitHub Pages, open it in the **Workbench Hub** (`#project=<id>`), or browse the **Source Code** folder.

### Track 01 — UI Layouts (`01-ui-layouts/`)

<details>
<summary><strong>📂 Expand Track 01 · Responsive Landings, Audio Ecosystems, 3D Studios &amp; Multi-Page Systems (12 builds)</strong></summary>

| # | Project | Summary &amp; Multi-Stage Flow | Key Tech &amp; APIs | Links |
| :-: | :--- | :--- | :--- | :--- |
| **01** | **Loruki Cloud Hosting** | 4-stage cloud platform: streaming CLI &amp; 5-region latency tester, vCPU/RAM pricing calculator, runnable SDK sandbox (`Node`/`Python`/`Go`/`Rust`), and cross-page Deploy Wizard. | `localStorage` · Multi-page (`index`, `features`, `docs`) · Web Audio | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/responsive-flex-layout/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=responsive-flex-layout) · [Code](./01-ui-layouts/responsive-flex-layout) |
| **02** | **Acme Digital Studio** | 3-page agency pipeline linking filterable case studies (`index.html`) to a Scope Estimator (`about.html`) and pre-filled SOW Proposal Generator (`services.html`). | Cross-page state · Live sprint math · Proposal preview | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/acme-agency-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=acme-agency-landing) · [Code](./01-ui-layouts/acme-agency-landing) |
| **03** | **myTunes Spatial Ecosystem** | 3-stage media ecosystem: Desktop/Mobile/Spatial tier matrix, multi-track Web Audio synth player with Canvas spectrum &amp; queue, and Gift Card Redeemer. | `AudioContext` · `<canvas>` FFT · Queue reorder | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/acme-product-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=acme-product-landing) · [Code](./01-ui-layouts/acme-product-landing) |
| **04** | **Curated Acrylic Gallery** | 3-stage fine-art collector flow: style/size exhibition filter, Wall-Scale &amp; Float-Frame Studio, and printable Digital Certificate of Authenticity ledger. | Interactive framing · `window.print()` · `localStorage` COA | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/acrylic-art-gallery/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=acrylic-art-gallery) · [Code](./01-ui-layouts/acrylic-art-gallery) |
| **05** | **Rex Store India Flagship** | 4-stage hardware commerce app: catalog + 3-device Spec Matrix, finish/storage/AppleCare+/trade-in configurator, 18% IGST bag, and printable GST invoice. | IGST math · Promo codes · 3-step checkout | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/apple-product-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=apple-product-landing) · [Code](./01-ui-layouts/apple-product-landing) |
| **06** | **The River Coastal Retreat** | 3-stage retreat booking app: seasonal tide/visibility guide, itemized Villa &amp; Expedition tariff builder with eco levy, and printable day-by-day itinerary. | Date tariff engine · Excursions · Print itinerary | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/beach-travel-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=beach-travel-landing) · [Code](./01-ui-layouts/beach-travel-landing) |
| **07** | **Roshan Media Optical Focus** | 3-stage studio showcase: Hover/Sharp/Bokeh aperture telemetry hero, filterable cinema reels with gear specs, and instant Shoot Booking &amp; Call Sheet wizard. | Optical filter telemetry · Quote wizard · Gear tags | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/blur-landing-page/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=blur-landing-page) · [Code](./01-ui-layouts/blur-landing-page) |
| **08** | **StreamVault 2026 Streaming** | 3-stage streaming flagship: INR/USD/EUR/GBP 4K plan matrix, genre-filtered catalog + Canvas trailer scrubber + My List, and 3-step member onboarding. | Multi-currency · `<canvas>` trailer · Persistent My List | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/netflix-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=netflix-landing) · [Code](./01-ui-layouts/netflix-landing) |
| **09** | **Streamline Depth Parallax** | 3-stage storytelling showcase: reduced-motion-safe parallax layers, `IntersectionObserver` Chapter Rail, 3-reel Canvas Showreel scrubber, Light/Dark paper &amp; Dossier export. | `IntersectionObserver` · Paper switch · Dossier download | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/parallax-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=parallax-landing) · [Code](./01-ui-layouts/parallax-landing) |
| **10** | **Spatial Architecture Monograph** | 3-stage architectural monograph reader: fixed-parallax chapters, 6-plate interactive archive &amp; elevation Spec Drawer, paper/type toggles, and Edition Manifest export. | Plate scrubber · Spec drawer · Manifest export | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/parallax-multi-section/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=parallax-multi-section) · [Code](./01-ui-layouts/parallax-multi-section) |
| **11** | **Sluralpright Developer Portal** | 2-stage developer portal transitioning from Sign In / Sign Up / SSO with Shannon entropy meter &amp; 1-click demo autofill into a persisted Skill Path Tracker &amp; 5-question Skill IQ quiz. | Shannon entropy · Quiz scorer · Course progress | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/pluralsight-homepage/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=pluralsight-homepage) · [Code](./01-ui-layouts/pluralsight-homepage) |
| **12** | **AERO-X 3D Sneaker Studio** | 3-stage sneaker studio: cursor-tracking 3D tilt colorway showcase, US/UK/EU size converter + midsole density telemetry, and size-locked Quick-Bag with promo codes. | Pointer 3D tilt · Size matrix · Cart reservation | [Live](https://rexroshan002.github.io/Sample-Projects/demos/01-ui-layouts/shoe-store-landing/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=shoe-store-landing) · [Code](./01-ui-layouts/shoe-store-landing) |

</details>

---

### Track 02 — DOM Projects (`02-dom-projects/`)

<details>
<summary><strong>⚡ Expand Track 02 · Markov AI, 3D Coverflow, Flip Countdowns, Creator Studio &amp; Darkroom (6 builds)</strong></summary>

| # | Project | Summary &amp; Multi-Stage Flow | Key Tech &amp; APIs | Links |
| :-: | :--- | :--- | :--- | :--- |
| **13** | **DevConnect Event Command Center** | 3-stage countdown hub: Multi-Event Radar (`+30d`, `+48h`, New Year, Custom) with 5-timezone sync (`IST`/`UTC`/`EST`/`PST`/`JST`), 3D flip digits + Canvas starfield + Focus Mode (<kbd>F</kbd>), and `.ics` calendar export. | `VCALENDAR` `.ics` export · `<canvas>` starfield · `localStorage` | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/event-countdown-timer/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=event-countdown-timer) · [Code](./02-dom-projects/event-countdown-timer) |
| **14** | **Global Travel 3D Coverflow Atlas** | 3-stage zero-dependency 3D coverflow atlas with dynamic ambient radial color syncing, bespoke SVG destination plates, Destination Field Guide drawer, and Multi-Stop Trip Budget Planner (`.txt` export). | CSS 3D `perspective` · Drag/Wheel nav · Trip budget math | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/image-carousel-slider/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=image-carousel-slider) · [Code](./02-dom-projects/image-carousel-slider) |
| **15** | **Multiverse Hero Dossier &amp; Squad** | 3-stage diagonal `clip-path` hero slider with per-hero accent theming, auto-progress rail, Power-Grid Dossier drawer, and 3-Hero Strike Squad Synergy &amp; Role Balance Calculator. | Diagonal `clip-path` · Synergy engine · Web Audio swooshes | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/marvel-slider/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=marvel-slider) · [Code](./02-dom-projects/marvel-slider) |
| **16** | **Tactical RPS Duel Arena** | 3-stage arcade duel arena: Best-of-3/5/Endless + Random / Markov Pattern-Reader / Counter-Bot AI, animated 3-2-1 SVG hand shake, `×1–×5` streak multipliers, and Leaderboard drawer. | Markov chain AI · Custom SVG hands · <kbd>R</kbd>/<kbd>P</kbd>/<kbd>S</kbd> shortcuts | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/rock-paper-scissors-game/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=rock-paper-scissors-game) · [Code](./02-dom-projects/rock-paper-scissors-game) |
| **17** | **Expanding Creator Network Studio** | 3-stage spring-eased creator showcase with category filters (`All`/`Creator`/`Network`/`Code`), Media Kit &amp; Rate Card drawer with 1-click handle copy, and Campaign Roster shortlist + brief export. | `cubic-bezier` spring · Clipboard API · Roster rollup | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/scroll-animation-effects/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=scroll-animation-effects) · [Code](./02-dom-projects/scroll-animation-effects) |
| **18** | **Rex's Editography Darkroom** | 3-stage photography darkroom: masonry gallery with genre/focal filters, EXIF + LUT hex swatches + interactive Before/After Grade clip-path slider + Fine-Art Print Quote drawer, and shutter-SFX Lightbox. | Before/After LUT slider · Print estimator · Lightbox keys | [Live](https://rexroshan002.github.io/Sample-Projects/demos/02-dom-projects/scroll-image-gallery/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=scroll-image-gallery) · [Code](./02-dom-projects/scroll-image-gallery) |

</details>

---

### Track 03 — Logic Apps (`03-logic-apps/`)

<details>
<summary><strong>🧠 Expand Track 03 · Seeded Minesweeper, CSPRNG KeyForge, Reading OS &amp; Pulse CRM (4 builds)</strong></summary>

| # | Project | Summary &amp; Multi-Stage Flow | Key Tech &amp; APIs | Links |
| :-: | :--- | :--- | :--- | :--- |
| **19** | **Tactical Minesweeper Pro** | 3-stage tactical puzzle: Beginner/Intermediate/Expert/Custom grid + shareable Mulberry32 deterministic Seed (`?seed=...&d=...`), staggered ripple flood-fill, Canvas detonation particles, Chord Reveal, 3-hint Scanner (<kbd>H</kbd>), and 3BV Records Vault. | Mulberry32 PRNG · 3BV rating · `<canvas>` blast FX | [Live](https://rexroshan002.github.io/Sample-Projects/demos/03-logic-apps/minesweeper-js-game/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=minesweeper-js-game) · [Code](./03-logic-apps/minesweeper-js-game) |
| **20** | **KeyForge Cryptographic Suite** | 3-stage CSPRNG &amp; Diceware passphrase suite: mechanical Web Audio ticks, live Shannon entropy bits + 100B/s GPU crack-time estimator + weak-pattern audit, and searchable JSON-exportable Vault with 15s clipboard auto-clear. | `crypto.getRandomValues` · Diceware · 15s auto-clear | [Live](https://rexroshan002.github.io/Sample-Projects/demos/03-logic-apps/password-generator-app/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=password-generator-app) · [Code](./03-logic-apps/password-generator-app) |
| **21** | **Frost Pages Reading OS** | 3-stage reading tracker: Grid/Table view switcher, `All`/`Reading`/`Completed`/`Wishlist` tabs, `+15 pp` quick log, Book Inspector drawer with star ratings &amp; Completion ETA, Annual Goal modal, 5s Undo-Delete toast, and `FileReader` JSON backup. | `FileReader` JSON import · 5s Undo toast · ETA math | [Live](https://rexroshan002.github.io/Sample-Projects/demos/03-logic-apps/auth-ui-localstorage/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=auth-ui-localstorage) · [Code](./03-logic-apps/auth-ui-localstorage) |
| **22** | **Pulse CRM Contact OS** | 3-stage CRM directory: A–Z quick-jump rail, safe `<mark>` search highlighting, favorite pinning, Profile + timestamped Activity Timeline drawer with 1-click `.vcf` vCard export, and multi-select bulk actions + CSV/JSON export. | `VCARD 3.0` `.vcf` · CSV export · Bulk undo | [Live](https://rexroshan002.github.io/Sample-Projects/demos/03-logic-apps/contacts-manager-app/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=contacts-manager-app) · [Code](./03-logic-apps/contacts-manager-app) |

</details>

---

### Track 04 — Advanced UI (`04-advanced-ui/`)

<details>
<summary><strong>🏢 Expand Track 04 · Fluent 2 Flagship, Magnetic Portfolio, AppTheme Studio &amp; GridBizz Agency (4 builds)</strong></summary>

| # | Project | Summary &amp; Multi-Stage Flow | Key Tech &amp; APIs | Links |
| :-: | :--- | :--- | :--- | :--- |
| **23** | **Microsoft Fluent 2 Flagship** | 4-stage Fluent 2 storefront: Mica header + 4-column Mega-Menu + auto-advancing 3-slide carousel, <kbd>⌘K</kbd> Search + 3-Device Spec Compare modal, Surface/Copilot+ Configurator drawer, and Personal/Enterprise (`-8%`) bag checkout. | Fluent 2 Mica · Spec Compare · <kbd>⌘K</kbd> Search | [Live](https://rexroshan002.github.io/Sample-Projects/demos/04-advanced-ui/microsoft-homepage-clone/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=microsoft-homepage-clone) · [Code](./04-advanced-ui/microsoft-homepage-clone) |
| **24** | **Rex Roshan Interactive Portfolio** | 3-stage personal portfolio: Dark/Light theme, magnetic pointer buttons, stack filter (`React`/`TypeScript`/`WebGL`/`Automation`), Case-Study Dossier modal, and Scoped Project Inquiry drawer with printable receipt. | Magnetic cursor physics · Case Dossiers · Printable receipt | [Live](https://rexroshan002.github.io/Sample-Projects/demos/04-advanced-ui/personal-portfolio-v1/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=personal-portfolio-v1) · [Code](./04-advanced-ui/personal-portfolio-v1) |
| **25** | **AppTheme Product Studio** | 4-page stateful product studio (`index`, `about`, `services`, `contact`): interactive Product Tour &amp; Studio Benchmarks, Monthly/Annual (`-20%`) Plan + Sprint Configurator + Spec Drawer, and auto-hydrated Printable Kickoff Dossier (`LUME-2026-XXXX`). | 4-page URL + `localStorage` sync · Spec drawer · Print CSS | [Live](https://rexroshan002.github.io/Sample-Projects/demos/04-advanced-ui/lume-modern-website/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=lume-modern-website) · [Code](./04-advanced-ui/lume-modern-website) |
| **26** | **GridBizz Digital Agency** | 3-stage asymmetric Swiss-editorial CSS Grid agency: Monthly/Annual (`-20%`) billing switcher, Deliverable Breakdown slide-over drawer, fullscreen keyboard Lightbox, and persistent Retainer Booking Vault (`GRID-2026-XXXX`). | Named CSS Grid areas · Keyboard Lightbox · Booking modal | [Live](https://rexroshan002.github.io/Sample-Projects/demos/04-advanced-ui/responsive-grid-demo/index.html) · [Hub](https://rexroshan002.github.io/Sample-Projects/#project=responsive-grid-demo) · [Code](./04-advanced-ui/responsive-grid-demo) |

</details>

---

## ⌨ Workbench &amp; Keyboard Shortcuts

<details>
<summary><strong>Global Hub Controls &amp; Per-Project Keyboard Map</strong></summary>

### Showcase Hub Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| <kbd>⌘</kbd> + <kbd>K</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> | Anywhere in Hub | Toggle Command Search quick-launcher modal |
| <kbd>/</kbd> | Library grid | Focus search filter input |
| <kbd>←</kbd> / <kbd>→</kbd> | Workbench open | Navigate to previous / next project in filtered pool |
| <kbd>Esc</kbd> | Modal / Workbench | Close active workbench or command palette |

### Standalone Demo Shortcuts

| Shortcut | Project(s) | Action |
| :--- | :--- | :--- |
| <kbd>M</kbd> | All Web Audio Apps | Toggle synthesized Web Audio SFX mute state |
| <kbd>R</kbd> / <kbd>P</kbd> / <kbd>S</kbd> / <kbd>L</kbd> | Tactical RPS Duel Arena | Throw Rock / Paper / Scissors / open Leaderboard drawer |
| <kbd>F</kbd> | DevConnect Countdown | Toggle distraction-free Focus Mode |
| <kbd>H</kbd> | Tactical Minesweeper Pro | Trigger Tactical Scanner hint (up to 3 per board) |
| <kbd>←</kbd> / <kbd>→</kbd> / <kbd>I</kbd> / <kbd>Esc</kbd> | Darkroom Gallery &amp; GridBizz | Navigate Lightbox slides, toggle EXIF drawer, or close overlay |
| <kbd>⌘</kbd> + <kbd>K</kbd> | Microsoft Fluent 2 Flagship | Open storefront quick-search overlay |

</details>

---

## 🔍 Design Rules &amp; 6-Point Craft Audit

Every project inside the library is statically analyzed by [`src/server/designRulesAnalyzer.ts`](./src/server/designRulesAnalyzer.ts) (in live dev/prod mode) and pre-compiled into [`dist/static-api/design-rules/`](./scripts/prepare-static-deploy.ts) (for static GitHub Pages).

<details>
<summary><strong>Inspect What the Analyzer Extracts &amp; Enforces</strong></summary>

### Extracted Design Specifications
- **Color Palette &amp; Contrast Ink**: Extracts frequency-sorted hex colors from custom CSS, infers roles (`Brand / Accent`, `Dark Canvas / Ink`, `Light Surface / Ink`, `Success / Status`), and computes WCAG relative luminance contrast ink (`#111111` vs `#ffffff`).
- **`:root` Design Tokens**: Categorizes CSS custom properties into `color`, `typography`, `spacing`, `motion`, and `other` with 1-click `var(--token)` copy.
- **Typography &amp; Scale**: Parses Google Fonts imports, declared font stacks, `clamp()` fluid typography scales, and observed `font-size` steps.
- **Layout, Motion &amp; UX Signals**: Detects CSS Grid, Named Grid Areas, Flexbox, `@media` breakpoints, `@keyframes`, `cubic-bezier(...)` curves, Web Audio (`AudioContext` / `BiquadFilterNode` / `AnalyserNode`), Canvas 2D, `localStorage`, `.ics`/`.vcf` exports, and PRNG/Markov engines.

### 6-Point Automated Craft Checklist
- [x] **Design Tokens (`:root`)** — CSS custom properties declared for theme consistency
- [x] **Responsive Viewport &amp; Media Queries** — `<meta name="viewport">` and `@media` breakpoints present
- [x] **Semantic HTML &amp; ARIA** — Landmarks (`header`, `main`, `nav`, `section`, `article`, `footer`) + `aria-*` attributes
- [x] **Zero Blocking Alerts** — All user feedback uses inline states, modals, or non-blocking toasts (`0` `alert()` calls)
- [x] **Zero Placeholder Copy** — Domain-authentic copy (`0` `Lorem ipsum` occurrences)
- [x] **Reduced Motion Respect** — `@media (prefers-reduced-motion: reduce)` guards active

</details>

---

## 🌐 SEO, AEO &amp; GitHub Pages Deployment

This repository is engineered for both **search engine indexing (SEO)** and **AI answer-engine retrieval (AEO)** alongside one-click **GitHub Pages CI/CD**.

<details>
<summary><strong>SEO, AEO &amp; GitHub Pages Production Checklist</strong></summary>

### Search &amp; Answer Engine Optimization (AEO)
- [x] **Hub Meta &amp; Social Cards** ([`index.html`](./index.html)) — Branded `<title>`, 120–160 char description, OpenGraph (`og:type`, `og:image`, `og:url`), Twitter `summary_large_image` card using [`public/og-card.jpg`](./public/og-card.jpg), dynamic per-demo `<title>`/`description` updates, and runtime canonical synchronization.
- [x] **Schema.org `@graph` JSON-LD** — Structured data for `Person`, `WebSite` (with `SearchAction` `?q=` target &amp; `SpeakableSpecification`), `WebApplication`, `CollectionPage`, and a 6-question `FAQPage` synchronized 1:1 with the visible `#faq` section.
- [x] **Per-Project SEO Injection** ([`scripts/inject-project-seo.ts`](./scripts/inject-project-seo.ts)) — Every standalone project HTML page carries unique `<meta name="description">`, OpenGraph/Twitter tags, adaptive SVG favicon, and tailored `WebApplication` / `SoftwareApplication` / `VideoGame` / `ProfilePage` JSON-LD.
- [x] **Live AEO Machine Endpoints** — [`llms.txt`](https://rexroshan002.github.io/Sample-Projects/llms.txt) ([source](./public/llms.txt)), [`llms-full.txt`](https://rexroshan002.github.io/Sample-Projects/llms-full.txt) ([source](./public/llms-full.txt)), [`sitemap.xml`](https://rexroshan002.github.io/Sample-Projects/sitemap.xml) ([source](./public/sitemap.xml) · `34` URLs), and [`robots.txt`](https://rexroshan002.github.io/Sample-Projects/robots.txt) ([source](./public/robots.txt)) welcoming `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot`, and `Google-Extended`.

### GitHub Pages Zero-Backend Portability
- [x] **Relative Asset Base** — [`vite.config.ts`](./vite.config.ts) sets `base: './'` and [`src/utils/paths.ts`](./src/utils/paths.ts) resolves all demo iframes, preview images, and static fetches against `import.meta.env.BASE_URL` so subpath hosting (`/Sample-Projects/`) works identically to root domains.
- [x] **Pages Artifacts** — `npm run build` automatically outputs `dist/.nojekyll`, `dist/404.html`, `dist/demos/*`, `dist/static-api/design-rules/*.json`, and rewrites absolute canonical/OG URLs in `dist/index.html` from `SITE_URL`.
- [x] **GitHub Actions CI/CD** — [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) runs `npm run lint` → `npm run build` → `npm run audit:launch` → `actions/deploy-pages@v4` on every push to `main`.

> **Live Deployment:** **[https://rexroshan002.github.io/Sample-Projects/](https://rexroshan002.github.io/Sample-Projects/)** · To deploy from your fork: **Settings → Pages → Build and deployment → Source → GitHub Actions**, then push to `main`.

</details>

---

## 🛠 Scripts &amp; API Reference

<details>
<summary><strong>npm Scripts, Express Endpoints &amp; Directory Tree</strong></summary>

### Package Scripts (`package.json`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express 5 + Vite middleware server on port `3000` |
| `npm run build` | Run `vite build` followed by `tsx scripts/prepare-static-deploy.ts` to populate `dist/` |
| `npm run start` | Run Express 5 production server (`NODE_ENV=production`) |
| `npm run lint` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run seo:inject` | Inject/refresh SEO meta tags and Schema.org JSON-LD across all track HTML files |
| `npm run audit:launch` | Validate `dist/` root files, SEO/JSON-LD, sitemap/llms.txt, JS syntax, and craft checks |

### Express Endpoints (`server.ts`)

| Endpoint | Method | Response |
| :--- | :---: | :--- |
| `/healthz` | `GET` | `200 OK` JSON health probe (`{ status: "ok", service: "frontend-practice-library" }`) |
| `/api/source?file=<track/project/file>` | `GET` | Path-traversal-safe read-only source file payload (`content`, `language`, `lineCount`, `sizeBytes`) |
| `/api/design-rules?dir=<track/project>&title=...` | `GET` | Live design system extraction &amp; 6-point craft audit JSON |
| `/demos/<track>/*` | `GET` | Static file serving for all standalone interactive demos |

### Environment Variables (`.env.example`)

```ini
PORT=3000
NODE_ENV=development
SITE_URL=https://rexroshan002.github.io/Sample-Projects/
```

### Repository Tree

```text
Sample-Projects/
├── .github/workflows/
│   └── deploy-pages.yml           # Automated GitHub Pages lint, build, audit & deploy
├── 01-ui-layouts/                 # Track 01: Multi-stage landing & layout systems
├── 02-dom-projects/               # Track 02: Event-driven DOM, sliders, games & galleries
├── 03-logic-apps/                 # Track 03: State-heavy utilities & logic games
├── 04-advanced-ui/                # Track 04: Enterprise storefronts, grids & portfolios
├── public/
│   ├── .nojekyll                  # Bypass Jekyll on GitHub Pages
│   ├── favicon.svg                # Adaptive light/dark geometric vector icon
│   ├── llms.txt & llms-full.txt   # Answer Engine Optimization (AEO) markdown indexes
│   ├── og-card.jpg                # 16:9 OpenGraph / Twitter social preview image
│   ├── robots.txt                 # Crawler & AI bot directives
│   ├── site.webmanifest           # PWA-friendly web manifest
│   └── sitemap.xml                # Search & demo XML sitemap
├── scripts/
│   ├── inject-project-seo.ts      # Per-demo SEO + Schema.org JSON-LD injector
│   ├── prepare-static-deploy.ts   # Copies demos & generates static design-rules JSON
│   └── prelaunch-audit.ts         # Pre-launch SEO, AEO & static bundle verifier
├── src/
│   ├── components/                # Header, Toolbar, ProjectCard, Workbench, Inspectors
│   ├── data/projects.ts           # Canonical metadata catalog for the library
│   ├── hooks/useTheme.ts          # System / Light / Dark persistence
│   ├── server/designRulesAnalyzer.ts
│   ├── types/designRules.ts
│   └── utils/                     # Syntax highlighter & BASE_URL path resolver
├── index.html                     # Hub entry with Schema.org @graph & FAQPage JSON-LD
├── server.ts                      # Hardened Express 5 server & static asset host
└── vite.config.ts                 # Vite 8 config with base: './'
```

</details>

---

## 📄 License &amp; Author

Built and maintained by **Rex Roshan** ([@rexroshan002](https://github.com/rexroshan002)). Released under the [MIT License](./LICENSE).
