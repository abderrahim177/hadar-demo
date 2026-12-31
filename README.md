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

## Accounts and the API

The screen runs in two modes, decided at build time and at load time:

- **Free mode** (what the GitHub Pages build is): no account, no server, the take
  never leaves the browser. This is the mode the demo is shown in.
- **Signed-in mode**: the same screen, plus an account, so a take is kept on the
  server and can be played back from anywhere.

The API base comes from `VITE_API_URL` (inlined at build time):

| build | `VITE_API_URL` | behaviour |
| --- | --- | --- |
| `npm run dev`, `npm run build` | unset | `http://localhost:8000/api/v1` |
| `npm run build:demo` (Pages) | empty | no API at all, no account UI, no network calls |
| anything else | your URL | that API |

When the API is set, the client probes `GET /health` once at load. If it answers,
a quiet "sign in" link appears under the note; if it does not answer (or no API is
configured), the screen is exactly the free demo: nothing about accounts is shown
and nothing is requested.

Signed in, the client:

- registers or logs in, and asks for the four abilities it uses
  (`topics:read`, `recordings:read`, `recordings:write`, `analysis:request`);
- keeps the token in this browser only (`localStorage`, tied to the API base that
  minted it, removed on sign out, revoked server-side on sign out);
- spins the server's topic library for the current language, falling back to the
  built-in list if that call fails;
- uploads each finished take as multipart (`audio`, `language`, `duration_seconds`,
  `topic_id`) and lists the newest takes under the mic;
- plays a take back through the signed URL the API returns, and refreshes the list
  when a URL has expired;
- deletes through the same confirmation modal as the local take;
- shows the analysis honestly: a score only when the API says `completed`, and
  "analysis is not configured on this server" when the provider is missing.

Nothing else was added: no dashboard, no settings page, no extra routes.

### Running the API locally

```bash
git clone https://github.com/abderrahim177/hder-api.git
cd hder-api && composer install
cp .env.example .env && php artisan key:generate
# SQLite is enough for a local run:
#   DB_CONNECTION=sqlite, DB_DATABASE=/absolute/path/database/database.sqlite
php artisan migrate --seed
php artisan serve      # http://localhost:8000
```

Then `npm run dev` here and open the site: the sign-in link appears once the API
answers. The API allows `http://localhost:5173` and the GitHub Pages origin in CORS.

## Run

```bash
npm install
npm run dev        # local dev
npm run build      # production build into dist/
npm run build:demo # the Pages build: free mode, no API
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
