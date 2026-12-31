import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'

/**
 * The takes that live on the server: list, upload, delete, analyse.
 * Nothing here runs in free mode.
 */
export function useTakes({ token, enabled }) {
  const [items, setItems] = useState([])
  const [state, setState] = useState('idle') // idle | loading | ready | error
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    if (!enabled || !token) return
    setState((current) => (current === 'ready' ? 'ready' : 'loading'))
    try {
      const data = await api.recordings(token)
      setItems(Array.isArray(data?.data) ? data.data : [])
      setState('ready')
      setError(null)
    } catch (requestError) {
      setState('error')
      setError(requestError)
    }
  }, [enabled, token])

  useEffect(() => {
    if (enabled && token) {
      refresh()
      return
    }
    setItems([])
    setState('idle')
    setError(null)
  }, [enabled, token, refresh])

  const upload = useCallback(
    async ({ blob, filename, topicId, language, duration }) => {
      const form = new FormData()
      form.append('audio', blob, filename)
      form.append('language', language)
      form.append('duration_seconds', String(Math.max(1, Math.round(duration))))
      if (topicId) form.append('topic_id', String(topicId))

      const data = await api.upload(token, form)
      const created = data?.data ?? null
      if (created) setItems((current) => [created, ...current.filter((item) => item.id !== created.id)])
      return created
    },
    [token]
  )

  const remove = useCallback(
    async (id) => {
      await api.remove(token, id)
      setItems((current) => current.filter((item) => item.id !== id))
    },
    [token]
  )

  const analyse = useCallback(
    async (id) => {
      const data = await api.analyse(token, id)
      const analysis = data?.data ?? null
      setItems((current) => current.map((item) => (item.id === id ? { ...item, analysis } : item)))
      return analysis
    },
    [token]
  )

  return { items, state, error, refresh, upload, remove, analyse }
}
