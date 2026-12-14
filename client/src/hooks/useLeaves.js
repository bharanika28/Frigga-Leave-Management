import { useCallback, useEffect, useMemo, useState } from 'react'
import { getLeaves } from '../services/api'
import { normalizeLeave, sortByApplied, summarize } from '../utils/leave'

export function useLeaves() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getLeaves()
      setLeaves(sortByApplied(data.map(normalizeLeave)))
    } catch (err) {
      setError(err.message || 'Failed to load leave records.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const stats = useMemo(() => summarize(leaves), [leaves])

  return { leaves, stats, loading, error, refresh }
}
