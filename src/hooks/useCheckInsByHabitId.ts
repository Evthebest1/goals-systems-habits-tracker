import { useEffect, useState } from 'react'
import { listCheckInsForHabit, type CheckIn } from '../db'

export function useCheckInsByHabitId(habitIds: string[]) {
  const [map, setMap] = useState<Map<string, CheckIn[]>>(new Map())
  const key = habitIds.join(',')

  useEffect(() => {
    let cancelled = false
    Promise.all(habitIds.map((id) => listCheckInsForHabit(id).then((cs) => [id, cs] as const))).then((entries) => {
      if (!cancelled) setMap(new Map(entries))
    })
    return () => {
      cancelled = true
    }
  }, [key])

  return map
}
