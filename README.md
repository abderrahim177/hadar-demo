# هضر — Hadar

A one-screen speaking practice demo: spin for a random topic, pick a time, talk into the mic,
then listen back, download it, or delete it. Front end only — no accounts, no backend, no AI,
no payments. Nothing leaves the browser.

Live: https://abderrahim177.github.io/hadar-demo/

## Stack

- React 18 + Vite
- Tailwind v4 (`@tailwindcss/vite`)
- React Router (`HashRouter`; `App.jsx` holds only routes)
- MediaRecorder + Web Audio API for recording and the live waveform ring
- Self-hosted Lemonada / IBM Plex Sans Arabic / IBM Plex Sans (`src/fonts`)

## Identity

One palette, chosen for what the product is about: warm apricot is the warmth and
confidence of a human voice, deep violet-black is focus and depth, ivory paper in light mode.

| token | dark | light |
| --- | --- | --- |
| page | `#0D0A12` | `#FAF5EF` |
| surface | `#16121D` | `#FFFFFF` |
| accent | `#FF8A4C` | `#FF8A4C` (text: `#A84300`) |
| text | `#F7F1EA` | `#16121D` |
| muted | `#A099A8` | `#6E6675` |

Display font: Lemonada (curved, Arabic-first, self-hosted). Body: IBM Plex Sans Arabic /
IBM Plex Sans. Motion is CSS keyframes plus the Web Animations API, so nothing ships a
heavy animation library and the phone stays smooth.

Dark and light themes are both designed, not inverted. The light theme declares
`color-scheme: only light` so phone browsers stop force-darkening the page, and the toggle
switches `color-scheme` back to `dark` when dark is chosen.

## Languages

Moroccan Darija (Arabic script, RTL), English and French. The switcher translates the whole
UI and the topic library (30 topics per language, aligned by index).

## Run

```bash
npm install
npm run dev      # local dev
npm run build    # production build into dist/
```

Published from the `gh-pages` branch (Vite `base: '/hadar-demo/'`).

## Notes

Microphone access needs HTTPS or localhost. Safari records `audio/mp4`, Chrome `audio/webm`;
the download keeps whichever the browser produced.
