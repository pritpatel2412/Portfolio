# Prit Patel — Interactive Portfolio

Personal developer portfolio built as an interactive, scroll-driven studio desk. As you scroll, the active tool draws across the page in real time — writing headings, circling process steps, connecting sections, and rewinding cleanly when you scroll back up.

Live site: https://pritfolio.vercel.app

## Studio Worlds

Switch between 8 themes at any time from the bottom-left magnifying dock (or press `T`). Each world swaps the travelling tool, writing physics, paper texture, fonts, ink palette, and closing flourish.

| World | Tool | Surface | Color Switcher |
| --- | --- | --- | --- |
| Fountain Pen Notebook | Fountain pen | Dotted cream paper | Ink bottle |
| The Thread | Embroidery needle | Woven linen | Thread spool |
| The Neon Tube | Glassblower torch | Dark brick wall | Gas cylinder |
| The Paper Plane | Folded paper plane | Layered cut-paper sky | Paper sheet fan |
| The Lantern | Brass storm lantern | Midnight pine sky | Firefly jar |
| CAD Blueprint | Drafting stylus | Cyanotype grid | Lead selector |
| Slate Chalkboard | Blackboard chalk | Matte green slate | Chalk stick |
| Typewriter Case File | Red editor pencil | Ruled manila dossier | Stamp pad |

## Features

- **Continuous Scroll Animation** — Single SVG/Canvas path layer synced to scroll progress (writes forward, rewinds backward, pauses cleanly under `prefers-reduced-motion`).
- **Interactive Hero Canvas** — Draw, stitch, ignite, or skywrite directly on the hero surface with the active world's tool.
- **Pocket Hi-Fi Turntable** — Compact bottom-left audio deck (`M` to play/pause) with real album art, circular progress ring, groove-tracking tonearm, live Web Audio FFT equalizer, seek bar, volume control, collapsible 10-track crate, and direct Spotify track links.
- **Multi-Page Portfolio** — Dedicated routes for `/`, `/projects`, `/projects/:slug` (technical case studies), `/process`, `/experience`, `/resume`, and `/contact`, plus a `Cmd/Ctrl + K` index palette.
- **SEO, AEO & GEO Ready** — Canonical tags, dynamic `BreadcrumbList` and structured JSON-LD, Open Graph metadata, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.
- **Responsive Design** — Verified across desktop, tablet, and narrow mobile viewports (`360px` to `1440px`).

## Tech Stack

Zero UI frameworks, zero animation libraries, and zero runtime bloat:

- React 19
- TypeScript 5
- Vite 6
- React Router 7
- Native SVG, HTML5 Canvas 2D, and Web Audio API

## Project Structure

```text
.
├── public/
│   ├── assets/
│   │   ├── props/          # Transparent PNG tools, vinyl disc, and prop coordinate JSON
│   │   ├── work/           # Project screenshots (960x600 JPG)
│   │   └── Prit_Resume.pdf # Embedded and downloadable resume
│   ├── icon.svg            # Favicons, touch icon, OG image, web manifest
│   ├── llms.txt            # Machine-readable summary for AI search engines
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/         # Nav, Footer, WorldSwitcher, VinylDeck, ScrollInkCanvas, etc.
│   ├── context/            # Shared theme, ink color, sound, and tool state (InkContext)
│   ├── data/               # Single source of truth: portfolio, themes, playlist, prop anchors
│   ├── lib/                # Audio engine, math helpers, hero canvas drawing logic
│   ├── pages/              # Home, Projects, ProjectDetail, Process, Experience, Resume, Contact
│   ├── App.tsx             # Route definitions and global layout shell
│   ├── main.tsx            # Entry point
│   └── styles.css          # Base layout, responsive rules, and all 8 world themes
├── index.html              # Fonts, metadata, structured JSON-LD, noscript fallback
├── vercel.json             # SPA fallback rewrites and cache headers
└── vite.config.ts
```

## Getting Started

Prerequisites: Node.js 18+ and npm.

```bash
git clone https://github.com/pritpatel2412/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Open `http://localhost:5173`.

### Scripts

```bash
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript type checks (tsc --noEmit)
npm run build      # Typecheck and build production bundle to dist/
npm run preview    # Preview the built dist/ bundle on port 4174
```

## Customize for Your Own Portfolio

Most content lives under `src/data/` so you can rebrand cleanly without rewriting components:

| What to change | File |
| --- | --- |
| Name, bio, skills, process, experience, projects, links | `src/data/portfolio.ts` |
| Theme palettes, tool widths, copy, and seal images | `src/data/themes.ts` |
| Turntable tracks, cover art, Spotify IDs, audio URLs | `src/data/playlist.ts` |
| Project thumbnails and downloadable resume | `public/assets/work/` and `public/assets/Prit_Resume.pdf` |
| Favicons, Open Graph image, sitemap, and `llms.txt` | `public/` and `index.html` |

If you swap the turntable audio tracks, `previewUrl` accepts either public preview streams or your own licensed local audio files placed in `public/assets/audio/`.

## Deployment

Configured for Vercel out of the box via `vercel.json` (SPA fallback routing to `index.html` for client-side routes). Connect the repository, keep the build command as `npm run build`, and set the output directory to `dist`.

## Contact

- Portfolio: https://pritfolio.vercel.app
- GitHub: https://github.com/pritpatel2412
- LinkedIn: https://www.linkedin.com/in/prit-patel-904272307
- Email: pritptl2412@gmail.com

## License

Licensed under the [MIT License](LICENSE).
