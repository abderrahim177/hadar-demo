import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_ENABLED } from '../api/config.js'
import { api, ApiError } from '../api/client.js'
import { clearSession, readSession, writeSession } from './tokenStore.js'

// The client asks for exactly the abilities it uses, nothing more.
const ABILITIES = ['topics:read', 'recordings:read', 'recordings:write', 'analysis:request']
const DEVICE_NAME = 'hadar-web'

const AccountContext = createContext(null)

/**
 * Decides what the screen is: the free demo (no API, or an API that does not
 * answer) or the signed-in mode. Probing is silent and short; until the API
 * answers, nothing about accounts is shown.
 */
export function AccountProvider({ children }) {
  const [status, setStatus] = useState(API_ENABLED ? 'probing' : 'disabled')
  const [analysisConfigured, setAnalysisConfigured] = useState(null)
  const [session, setSession] = useState(() => (API_ENABLED ? readSession() : null))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!API_ENABLED) return undefined
    let cancelled = false
    api
      .health()
      .then((data) => {
        if (cancelled) return
        setAnalysisConfigured(Boolean(data?.analysis_configured))
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('offline')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const token = session?.token ?? null

  // A stored token is checked once the API answers: revoked or expired tokens
  // go quietly, so the site falls back to the free demo instead of a dead session.
  useEffect(() => {
    if (status !== 'ready' || !token) return undefined
    let cancelled = false
    api
      .me(token)
      .then((data) => {
        if (cancelled) return
        setSession((current) => {
          if (!current || current.token !== token) return current
          const next = { ...current, user: data?.user ?? current.user, abilities: data?.abilities ?? current.abilities }
          writeSession(next)
          return next
        })
      })
      .catch((requestError) => {
        if (cancelled) return
        if (requestError instanceof ApiError && requestError.status === 401) {
          clearSession()
          setSession(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [status, token])

  const applyAuth = useCallback((data) => {
    const next = { token: data.token, user: data.user ?? null, abilities: data.abilities ?? [] }
    writeSession(next)
    setSession(next)
    setError(null)
  }, [])

  const signIn = useCallback(
    async ({ email, password }) => {
      setBusy(true)
      setError(null)
      try {
        applyAuth(await api.login({ email, password, device_name: DEVICE_NAME, abilities: ABILITIES }))
        return true
      } catch (requestError) {
        setError(requestError)
        return false
      } finally {
        setBusy(false)
      }
    },
    [applyAuth]
  )

  const signUp = useCallback(
    async ({ name, email, password, passwordConfirmation }) => {
      setBusy(true)
      setError(null)
      try {
        applyAuth(
          await api.register({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
            device_name: DEVICE_NAME,
            abilities: ABILITIES,
          })
        )
        return true
      } catch (requestError) {
        setError(requestError)
        return false
      } finally {
        setBusy(false)
      }
    },
    [applyAuth]
  )

  const signOut = useCallback(async () => {
    const current = session?.token
    clearSession()
    setSession(null)
    setError(null)
    if (current) {
      try {
        await api.logout(current)
      } catch (requestError) {
        /* the token is gone locally; the server copy expires on its own */
      }
    }
  }, [session])

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      status,
      signedIn: status === 'ready' && Boolean(session),
      token: session?.token ?? null,
      user: session?.user ?? null,
      abilities: session?.abilities ?? [],
      analysisConfigured,
      busy,
      error,
      signIn,
      signUp,
      signOut,
      clearError,
    }),
    [status, session, analysisConfigured, busy, error, signIn, signUp, signOut, clearError]
  )

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const value = useContext(AccountContext)
  if (!value) throw new Error('useAccount must be used inside AccountProvider')
  return value
}
