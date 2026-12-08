import { useEffect, useState } from 'react'
import {
  DEFAULT_MAP_SCALE,
  getMapScale,
  type MapScale,
} from '../lib/valorantMaps'

export function useMapScale(mapName: string | null) {
  const [scale, setScale] = useState<MapScale>(DEFAULT_MAP_SCALE)

  useEffect(() => {
    if (!mapName) {
      setScale(DEFAULT_MAP_SCALE)
      return
    }
    let alive = true
    setScale(DEFAULT_MAP_SCALE)
    getMapScale(mapName).then((next) => {
      if (alive) setScale(next)
    })
    return () => {
      alive = false
    }
  }, [mapName])

  return scale
}
