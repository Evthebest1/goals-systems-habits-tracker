import { useCallback, useEffect, useState } from 'react'

export function useAsyncList<T>(fetcher: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setItems(await fetcher())
    setLoading(false)
  }, [fetcher])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { items, loading, refresh }
}
