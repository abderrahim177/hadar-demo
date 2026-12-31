import { API_BASE } from './config.js'

/**
 * One error shape for every call, so the UI can decide what to say from the
 * status code instead of parsing server text.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, errors = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

const DEFAULT_TIMEOUT = 15000

async function request(path, { method = 'GET', token, body, timeout = DEFAULT_TIMEOUT } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  const headers = { Accept: 'application/json' }
  let payload

  if (token) headers.Authorization = `Bearer ${token}`
  if (body instanceof FormData) {
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: payload,
      signal: controller.signal,
    })
  } catch (error) {
    throw new ApiError(error?.name === 'AbortError' ? 'timeout' : 'network', { status: 0 })
  } finally {
    clearTimeout(timer)
  }

  if (response.status === 204) return null

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch (error) {
      throw new ApiError('invalid_response', { status: response.status })
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || 'request_failed', {
      status: response.status,
      errors: data?.errors ?? null,
    })
  }

  return data
}

export const api = {
  // Short timeout: this call decides whether the site offers accounts at all.
  health: () => request('/health', { timeout: 4000 }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: (token) => request('/auth/me', { token }),
  logout: (token) => request('/auth/logout', { method: 'POST', token }),
  topics: (token, language) => request(`/topics?language=${encodeURIComponent(language)}`, { token }),
  recordings: (token) => request('/recordings', { token }),
  upload: (token, form) => request('/recordings', { method: 'POST', body: form, token, timeout: 60000 }),
  remove: (token, id) => request(`/recordings/${id}`, { method: 'DELETE', token }),
  analyse: (token, id) =>
    request(`/recordings/${id}/analysis`, { method: 'POST', body: {}, token, timeout: 60000 }),
}
