import { useEffect, useState } from 'react'
import { getAgentAbilities, type AgentAbility } from '../lib/valorantApi'
import { prefetchIcon } from '../lib/iconCache'

export type AbilitiesStatus = 'idle' | 'loading' | 'ready' | 'error'

export function useAgentAbilities(name: string | null) {
  const [abilities, setAbilities] = useState<AgentAbility[]>([])
  const [status, setStatus] = useState<AbilitiesStatus>('idle')

  useEffect(() => {
    if (!name) {
      setAbilities([])
      setStatus('idle')
      return
    }
    let alive = true
    setStatus('loading')
    getAgentAbilities(name)
      .then((list) => {
        if (!alive) return
        setAbilities(list)
        setStatus('ready')
        for (const ability of list) {
          if (ability.icon) prefetchIcon(ability.icon)
        }
      })
      .catch(() => {
        if (!alive) return
        setAbilities([])
        setStatus('error')
      })
    return () => {
      alive = false
    }
  }, [name])

  return { abilities, status }
}
