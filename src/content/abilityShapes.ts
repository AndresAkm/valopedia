import type { AbilitySlot, TacticalShapeType } from '../types/board'
import {
  resolveAbilityDimensions,
  type AbilitySizeOverrides,
} from './abilityGeometry'

export { metersToPixels } from './abilityGeometry'

export interface AbilityShapeConfig {
  shape: TacticalShapeType
  radiusMeters?: number
  lengthMeters?: number
  widthMeters?: number
  angleDeg?: number
  ringMeters?: number
  smokeIconRatio?: number
  color?: string
}

export const TACTICAL_SHAPES: {
  id: TacticalShapeType
  label: string
  glyph: string
}[] = [
  { id: 'smoke', label: 'Humo', glyph: '◯' },
  { id: 'wall', label: 'Muro', glyph: '▭' },
  { id: 'zone', label: 'Zona', glyph: '◌' },
  { id: 'cone', label: 'Cono', glyph: '◔' },
  { id: 'marker', label: 'Marcador', glyph: '◈' },
]

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function abilityUuidFor(agentName: string, slot: AbilitySlot) {
  return `${slugify(agentName)}:${slot}`
}

type AbilityEntryOptions = AbilitySizeOverrides & {
  smokeIconRatio?: number
  color?: string
}

interface AbilityEntry {
  shape: TacticalShapeType
  options: AbilityEntryOptions
}

function entry(
  shape: TacticalShapeType,
  options: AbilityEntryOptions = {},
): AbilityEntry {
  return { shape, options }
}

const ABILITY_SHAPES: Record<string, AbilityEntry> = {
  'jett:C': entry('marker'),
  'jett:Q': entry('marker'),
  'jett:E': entry('smoke', { radiusRatio: 0.9333 }),
  'jett:X': entry('marker'),

  'phoenix:C': entry('zone', { radiusRatio: 0.72 }),
  'phoenix:Q': entry('cone', { lengthRatio: 0.8333, angleDeg: 52 }),
  'phoenix:E': entry('wall', { lengthRatio: 1, widthRatio: 0.9444 }),
  'phoenix:X': entry('marker'),

  'raze:C': entry('zone', { radiusRatio: 0.8 }),
  'raze:Q': entry('zone', { radiusRatio: 0.92 }),
  'raze:E': entry('marker', { ringMeters: 3 }),
  'raze:X': entry('zone', { radiusRatio: 1.12 }),

  'reyna:C': entry('marker'),
  'reyna:Q': entry('marker'),
  'reyna:E': entry('cone', { lengthRatio: 0.8333, angleDeg: 48 }),
  'reyna:X': entry('marker'),

  'yoru:C': entry('cone', { lengthRatio: 0.75, angleDeg: 46 }),
  'yoru:Q': entry('marker'),
  'yoru:E': entry('marker'),
  'yoru:X': entry('marker'),

  'neon:C': entry('zone', { radiusRatio: 0.72 }),
  'neon:Q': entry('marker'),
  'neon:E': entry('wall', { lengthRatio: 1.3333, widthRatio: 0.7778 }),
  'neon:X': entry('cone', { lengthRatio: 1.5, angleDeg: 14 }),

  'iso:C': entry('cone', { lengthRatio: 1, angleDeg: 30 }),
  'iso:Q': entry('marker'),
  'iso:E': entry('wall', { lengthRatio: 1, widthRatio: 1 }),
  'iso:X': entry('zone', { radiusRatio: 1.4 }),

  'waylay:C': entry('marker'),
  'waylay:Q': entry('marker'),
  'waylay:E': entry('zone', { radiusRatio: 0.88 }),
  'waylay:X': entry('zone', { radiusRatio: 1 }),

  'hush:C': entry('cone', { lengthRatio: 0.8333, angleDeg: 52 }),
  'hush:Q': entry('zone', { radiusRatio: 0.8 }),
  'hush:E': entry('marker'),
  'hush:X': entry('zone', { radiusRatio: 1 }),

  'brimstone:C': entry('zone', { radiusRatio: 0.8 }),
  'brimstone:Q': entry('smoke', { radiusRatio: 1.1111, smokeIconRatio: 2.4 }),
  'brimstone:E': entry('zone', { radiusRatio: 0.88 }),
  'brimstone:X': entry('zone', { radiusRatio: 1.2 }),

  'viper:C': entry('smoke', { radiusRatio: 1, smokeIconRatio: 2.4 }),
  'viper:Q': entry('wall', { lengthRatio: 1.3333, widthRatio: 1 }),
  'viper:E': entry('zone', { radiusRatio: 0.8 }),
  'viper:X': entry('smoke', { radiusRatio: 1.5556, smokeIconRatio: 2.4 }),

  'omen:C': entry('cone', { lengthRatio: 0.9167, angleDeg: 32 }),
  'omen:Q': entry('smoke', { radiusRatio: 1.1111, smokeIconRatio: 2.4 }),
  'omen:E': entry('marker'),
  'omen:X': entry('marker'),

  'astra:C': entry('zone', { radiusRatio: 0.9 }),
  'astra:Q': entry('smoke', { radiusRatio: 1, smokeIconRatio: 2.45 }),
  'astra:E': entry('zone', { radiusRatio: 0.9 }),
  'astra:X': entry('wall', { lengthRatio: 1.5556, widthRatio: 0.8889 }),

  'harbor:C': entry('wall', { lengthRatio: 1.1111, widthRatio: 1.1111 }),
  'harbor:Q': entry('smoke', { radiusRatio: 1.1111, smokeIconRatio: 2.4 }),
  'harbor:E': entry('zone', { radiusRatio: 0.8 }),
  'harbor:X': entry('wall', { lengthRatio: 1.5556, widthRatio: 1.1111 }),

  'clove:C': entry('zone', { radiusRatio: 0.8 }),
  'clove:Q': entry('smoke', { radiusRatio: 1, smokeIconRatio: 2.4 }),
  'clove:E': entry('marker'),
  'clove:X': entry('marker'),

  'miks:C': entry('marker'),
  'miks:Q': entry('smoke', { radiusRatio: 1, smokeIconRatio: 2.4 }),
  'miks:E': entry('zone', { radiusRatio: 0.8 }),
  'miks:X': entry('zone', { radiusRatio: 1.2 }),

  'sova:C': entry('zone', { radiusRatio: 0.72 }),
  'sova:Q': entry('cone', { lengthRatio: 1.1667, angleDeg: 24 }),
  'sova:E': entry('marker', { ringMeters: 5 }),
  'sova:X': entry('cone', { lengthRatio: 1.6667, angleDeg: 12 }),

  'breach:C': entry('cone', { lengthRatio: 0.8333, angleDeg: 52 }),
  'breach:Q': entry('cone', { lengthRatio: 1.1667, angleDeg: 18 }),
  'breach:E': entry('cone', { lengthRatio: 1.1667, angleDeg: 16 }),
  'breach:X': entry('cone', { lengthRatio: 1.3333, angleDeg: 46 }),

  'skye:C': entry('cone', { lengthRatio: 0.8333, angleDeg: 35 }),
  'skye:Q': entry('cone', { lengthRatio: 0.8333, angleDeg: 52 }),
  'skye:E': entry('zone', { radiusRatio: 0.9 }),
  'skye:X': entry('marker', { ringMeters: 4 }),

  'kayo:C': entry('cone', { lengthRatio: 0.8333, angleDeg: 52 }),
  'kayo:Q': entry('zone', { radiusRatio: 0.8 }),
  'kayo:E': entry('zone', { radiusRatio: 0.8 }),
  'kayo:X': entry('zone', { radiusRatio: 1.4 }),

  'fade:C': entry('zone', { radiusRatio: 0.8 }),
  'fade:Q': entry('zone', { radiusRatio: 0.8 }),
  'fade:E': entry('cone', { lengthRatio: 0.8333, angleDeg: 30 }),
  'fade:X': entry('zone', { radiusRatio: 1.6 }),

  'gekko:C': entry('cone', { lengthRatio: 0.8333, angleDeg: 28 }),
  'gekko:Q': entry('cone', { lengthRatio: 0.75, angleDeg: 52 }),
  'gekko:E': entry('zone', { radiusRatio: 1 }),
  'gekko:X': entry('cone', { lengthRatio: 1, angleDeg: 32 }),

  'tejo:C': entry('zone', { radiusRatio: 0.8 }),
  'tejo:Q': entry('zone', { radiusRatio: 1 }),
  'tejo:E': entry('cone', { lengthRatio: 1.1667, angleDeg: 20 }),
  'tejo:X': entry('zone', { radiusRatio: 1.4 }),

  'sage:C': entry('zone', { radiusRatio: 0.8 }),
  'sage:Q': entry('marker'),
  'sage:E': entry('wall', { lengthRatio: 1, widthRatio: 1 }),
  'sage:X': entry('marker'),

  'cypher:C': entry('smoke', { radiusRatio: 0.6667 }),
  'cypher:Q': entry('marker', { ringMeters: 5 }),
  'cypher:E': entry('marker'),
  'cypher:X': entry('marker'),

  'killjoy:C': entry('marker', { ringMeters: 4 }),
  'killjoy:Q': entry('marker', { ringMeters: 6 }),
  'killjoy:E': entry('zone', { radiusRatio: 0.8 }),
  'killjoy:X': entry('zone', { radiusRatio: 1.4 }),

  'chamber:C': entry('marker'),
  'chamber:Q': entry('marker', { ringMeters: 5 }),
  'chamber:E': entry('marker', { ringMeters: 6 }),
  'chamber:X': entry('marker', { ringMeters: 4 }),

  'deadlock:C': entry('zone', { radiusRatio: 0.8 }),
  'deadlock:Q': entry('zone', { radiusRatio: 0.8 }),
  'deadlock:E': entry('wall', { lengthRatio: 1.1111, widthRatio: 0.8889 }),
  'deadlock:X': entry('cone', { lengthRatio: 1.1667, angleDeg: 18 }),

  'vyse:C': entry('marker'),
  'vyse:Q': entry('cone', { lengthRatio: 0.75, angleDeg: 46 }),
  'vyse:E': entry('zone', { radiusRatio: 0.8 }),
  'vyse:X': entry('zone', { radiusRatio: 1.2 }),

  'veto:C': entry('zone', { radiusRatio: 0.8 }),
  'veto:Q': entry('marker', { ringMeters: 5 }),
  'veto:E': entry('marker', { ringMeters: 5 }),
  'veto:X': entry('marker'),
}

function buildConfig(
  shape: TacticalShapeType,
  options: AbilityEntryOptions = {},
): AbilityShapeConfig {
  const { smokeIconRatio, color, ...overrides } = options
  return {
    shape,
    ...resolveAbilityDimensions(shape, overrides),
    smokeIconRatio,
    color,
  }
}

export function getAbilityShapeConfig(
  agentName: string,
  slot: AbilitySlot,
  _abilityName = '',
): AbilityShapeConfig {
  const known = ABILITY_SHAPES[abilityUuidFor(agentName, slot)]
  const shape = known?.shape ?? 'marker'
  return buildConfig(shape, known?.options)
}

export function getAbilityShapeForToken(token: {
  abilityUuid?: string
  abilityShape?: TacticalShapeType
}): AbilityShapeConfig {
  const known = token.abilityUuid
    ? ABILITY_SHAPES[token.abilityUuid]
    : undefined
  const shape = token.abilityShape ?? known?.shape ?? 'marker'
  const options = known && known.shape === shape ? known.options : undefined
  return buildConfig(shape, options)
}
