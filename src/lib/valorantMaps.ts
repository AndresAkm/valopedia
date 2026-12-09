import { fetchJsonCached } from './apiCache'

export interface MapScale {
  xMultiplier: number
  yMultiplier: number
  xScalarToAdd: number
  yScalarToAdd: number
}

const MAPS_URL = 'https://valorant-api.com/v1/maps?language=es-MX'

const CACHE_TTL_MS = 1000 * 60 * 60 * 24

export const DEFAULT_MAP_SCALE: MapScale = {
  xMultiplier: 0.000074,
  yMultiplier: 0.000074,
  xScalarToAdd: 0.5,
  yScalarToAdd: 0.5,
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

interface RawMap {
  displayName?: string
  xMultiplier?: number
  yMultiplier?: number
  xScalarToAdd?: number
  yScalarToAdd?: number
}

let cache: Record<string, MapScale> | null = null
let pending: Promise<Record<string, MapScale>> | null = null

function toScale(map: RawMap): MapScale {
  return {
    xMultiplier:
      typeof map.xMultiplier === 'number' && map.xMultiplier !== 0
        ? Math.abs(map.xMultiplier)
        : DEFAULT_MAP_SCALE.xMultiplier,
    yMultiplier:
      typeof map.yMultiplier === 'number' && map.yMultiplier !== 0
        ? Math.abs(map.yMultiplier)
        : DEFAULT_MAP_SCALE.yMultiplier,
    xScalarToAdd:
      typeof map.xScalarToAdd === 'number'
        ? map.xScalarToAdd
        : DEFAULT_MAP_SCALE.xScalarToAdd,
    yScalarToAdd:
      typeof map.yScalarToAdd === 'number'
        ? map.yScalarToAdd
        : DEFAULT_MAP_SCALE.yScalarToAdd,
  }
}

function fetchMapScales(): Promise<Record<string, MapScale>> {
  if (cache) return Promise.resolve(cache)
  if (pending) return pending

  pending = fetchJsonCached<{ data?: RawMap[] }>(MAPS_URL, CACHE_TTL_MS)
    .then((payload) => {
      const map: Record<string, MapScale> = {}
      for (const item of payload.data ?? []) {
        if (!item.displayName) continue
        map[slugify(item.displayName)] = toScale(item)
      }
      cache = map
      return map
    })
    .catch((error) => {
      pending = null
      throw error
    })

  return pending
}

export function getMapScale(name: string): Promise<MapScale> {
  return fetchMapScales()
    .then((map) => map[slugify(name)] ?? DEFAULT_MAP_SCALE)
    .catch(() => DEFAULT_MAP_SCALE)
}
