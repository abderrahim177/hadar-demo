// Where the هضر API lives, fixed at build time.
//
//   VITE_API_URL unset  -> local development default (php artisan serve)
//   VITE_API_URL=""     -> no API at all: the free, on-device demo only
//   VITE_API_URL=<url>  -> that API
//
// The value is inlined by Vite at build time, so a deployed bundle can be
// built in free mode on purpose (the GitHub Pages demo does exactly that).
const RAW = import.meta.env.VITE_API_URL

export const API_BASE =
  RAW === undefined ? 'http://localhost:8000/api/v1' : String(RAW).trim().replace(/\/+$/, '')

export const API_ENABLED = API_BASE.length > 0
