# هضر — Hadar

A one-screen speaking practice demo: spin for a random topic, pick a time, talk into the mic,
then listen back and download the recording. Front end only — no accounts, no backend, no AI,
no payments. Nothing leaves the browser.

Live: https://abderrahim177.github.io/hadar-demo/

## Stack

- React 18 + Vite
- Tailwind v4 (`@tailwindcss/vite`)
- React Router (`HashRouter`; `App.jsx` holds only routes)
- MediaRecorder + Web Audio API for recording and the live waveform ring
- Self-hosted Noto Kufi Arabic / IBM Plex Sans Arabic / IBM Plex Sans (`src/fonts`)

## Identity

| token | value |
| --- | --- |
| background | `#0E0E10` charcoal |
| accent | `#CCFF00` lime |
| text | `#FAFAF7` warm off-white |
| muted | `#8A8A94` |
| headings | Noto Kufi Arabic |
| body | IBM Plex Sans Arabic / IBM Plex Sans |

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
