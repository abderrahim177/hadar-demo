import { useEffect, useState } from 'react'
import { api } from '../api/client.js'

/**
 * The topic library. Free mode spins the built-in list; signed-in mode asks
 * the server for the same language and falls back to the built-in list if the
 * call fails, so spinning always works.
 */
export function useTopics({ token, enabled, language, fallback }) {
  const [remote, setRemote] = useState(null)

  useEffect(() => {
    if (!enabled || !token) {
      setRemote(null)
      return undefined
    }
    let cancelled = false
    api
      .topics(token, language)
      .then((data) => {
        if (cancelled) return
        const list = (Array.isArray(data?.data) ? data.data : [])
          .map((topic) => ({ id: topic.id, text: topic.text }))
          .filter((topic) => topic.text)
        setRemote(list.length > 0 ? list : null)
      })
      .catch(() => {
        if (!cancelled) setRemote(null)
      })
    return () => {
      cancelled = true
    }
  }, [enabled, token, language])

  return remote ?? fallback.map((text) => ({ id: null, text }))
}
