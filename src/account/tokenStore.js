import { API_BASE } from '../api/config.js'

const KEY = 'hadar-account'

/**
 * The token is kept with the API base it was minted for: a bundle pointed at a
 * different server ignores it instead of sending the token to the wrong host.
 */
export function readSession() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const saved = JSON.parse(raw)
    if (!saved || typeof saved.token !== 'string' || saved.base !== API_BASE) return null
    return {
      token: saved.token,
      user: saved.user ?? null,
      abilities: Array.isArray(saved.abilities) ? saved.abilities : [],
    }
  } catch (error) {
    return null
  }
}

export function writeSession(session) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...session, base: API_BASE }))
  } catch (error) {
    /* storage blocked: the session lives for this tab only */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch (error) {
    /* nothing to clear */
  }
}
