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

## The wordmark

The name is Darija and it is never translated. Arabic keeps the Arabic wordmark **هضر**;
English and French show the Latin wordmark **HDER** (same name, same letters read in Latin).
No "Speak", no "Parler", no translated line under it.

## The mark

The logo is the kashida — the horizontal stroke that joins Arabic letters — drawn as a
voice wave: one continuous line that rises, falls, and ends on the apricot dot.

- `src/components/Logo.jsx` draws it inline in `currentColor`, so it takes the text colour
  of whatever it sits in; only the dot is always the accent.
- It sits to the right of **هضر** in Arabic and to the left of **HDER** in English and French,
  following the document direction (it is simply the first child of the flex row).
- `public/favicon.svg`, `favicon-16.png`, `favicon-32.png`, `favicon.ico` and
  `apple-touch-icon.png` carry the tiled version: the wave on the violet-black tile, so it
  reads on light and dark browser chrome alike. The 16 px file is drawn with a heavier stroke
  (an optical-size variant, same silhouette) so it stays a wave at tab size instead of a smudge.
- `public/og.png` is the 1200×630 share card (`og:image` / `twitter:image`), the same mark and
  wordmark on the dark page colour.

## Backdrop

A full-screen WebGL shader (`VoiceField`) is the site's backdrop, mounted from first paint:
a calm, undulating surface seen from above, in two depth layers that drift at different
speeds. Depth and slow life only — no rings, no radial expansion, no zoom, nothing moving
toward the viewer — at very low contrast, quietest behind the reading column. While you
record, the surface's amplitude lifts slightly; it never changes character. `prefers-reduced-
motion` freezes it.

## Hand-drawn layer

`HandDrawn.jsx` holds the small hand-made details borrowed from the reference sites: an
animated squiggle under a topic that just landed, a slowly turning dotted ring behind the mic,
and a faint paper grain.

## Deleting a recording

Delete asks first. `ConfirmDialog` opens a modal (backdrop tap, Escape or "keep it" cancels;
"delete" removes the take), so a mis-tap never costs a recording.

## Languages

Moroccan Darija (Arabic script, RTL), English and French. The switcher translates the whole
UI and the topic library (30 topics per language, aligned by index); only the wordmark changes
script instead of translating.

## Run

```bash
npm install
npm run dev      # local dev
npm run build    # production build into dist/
```

Published from the `gh-pages` branch (Vite `base: '/hadar-demo/'`).

## References

Identity and motion were studied against speechtopicgen.com and speechpact.com. Taken: the
hand-drawn personality (squiggle, dotted ring, grain), warm paper instead of pure white, an
oversized curved display face, the slot-machine feel of the spin, and hand-lettered cues.
Left: their green-and-cream palette, their brush lettering, mascots, challenge/paywall copy
and serif Latin headline.

## Notes

Microphone access needs HTTPS or localhost. Safari records `audio/mp4`, Chrome `audio/webm`;
the download keeps whichever the browser produced.
