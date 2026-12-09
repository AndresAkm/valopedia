import type { AbilitySlot, TacticalShapeType } from '../types/board'
import type { MapScale } from '../lib/valorantMaps'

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

const DEFAULTS: Record<TacticalShapeType, AbilityShapeConfig> = {
  smoke: { shape: 'smoke', radiusMeters: 4.5 },
  wall: { shape: 'wall', lengthMeters: 9, widthMeters: 0.9 },
  zone: { shape: 'zone', radiusMeters: 5 },
  cone: { shape: 'cone', lengthMeters: 12, angleDeg: 56 },
  marker: { shape: 'marker', ringMeters: 0 },
}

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

function entry(
  shape: TacticalShapeType,
  metrics: Omit<AbilityShapeConfig, 'shape'> = {},
): AbilityShapeConfig {
  return { shape, ...metrics }
}

const ABILITY_SHAPES: Record<string, AbilityShapeConfig> = {
  'jett:C': entry('marker'),
  'jett:Q': entry('marker'),
  'jett:E': entry('smoke', { radiusMeters: 4.2 }),
  'jett:X': entry('marker'),

  'phoenix:C': entry('zone', { radiusMeters: 3.6 }),
  'phoenix:Q': entry('cone', { lengthMeters: 10, angleDeg: 52 }),
  'phoenix:E': entry('wall', { lengthMeters: 9, widthMeters: 0.85 }),
  'phoenix:X': entry('marker'),

  'raze:C': entry('zone', { radiusMeters: 4 }),
  'raze:Q': entry('zone', { radiusMeters: 4.6 }),
  'raze:E': entry('marker', { ringMeters: 3 }),
  'raze:X': entry('zone', { radiusMeters: 5.6 }),

  'reyna:C': entry('marker'),
  'reyna:Q': entry('marker'),
  'reyna:E': entry('cone', { lengthMeters: 10, angleDeg: 48 }),
  'reyna:X': entry('marker'),

  'yoru:C': entry('cone', { lengthMeters: 9, angleDeg: 46 }),
  'yoru:Q': entry('marker'),
  'yoru:E': entry('marker'),
  'yoru:X': entry('marker'),

  'neon:C': entry('zone', { radiusMeters: 3.6 }),
  'neon:Q': entry('marker'),
  'neon:E': entry('wall', { lengthMeters: 12, widthMeters: 0.7 }),
  'neon:X': entry('cone', { lengthMeters: 18, angleDeg: 14 }),

  'iso:C': entry('cone', { lengthMeters: 12, angleDeg: 30 }),
  'iso:Q': entry('marker'),
  'iso:E': entry('wall', { lengthMeters: 9, widthMeters: 0.9 }),
  'iso:X': entry('zone', { radiusMeters: 7 }),

  'waylay:C': entry('marker'),
  'waylay:Q': entry('marker'),
  'waylay:E': entry('zone', { radiusMeters: 4.4 }),
  'waylay:X': entry('zone', { radiusMeters: 5 }),

  'hush:C': entry('cone', { lengthMeters: 10, angleDeg: 52 }),
  'hush:Q': entry('zone', { radiusMeters: 4 }),
  'hush:E': entry('marker'),
  'hush:X': entry('zone', { radiusMeters: 5 }),

  'brimstone:C': entry('zone', { radiusMeters: 4 }),
  'brimstone:Q': entry('smoke', { radiusMeters: 5, smokeIconRatio: 2.4 }),
  'brimstone:E': entry('zone', { radiusMeters: 4.4 }),
  'brimstone:X': entry('zone', { radiusMeters: 6 }),

  'viper:C': entry('smoke', { radiusMeters: 4.5, smokeIconRatio: 2.4 }),
  'viper:Q': entry('wall', { lengthMeters: 12, widthMeters: 0.9 }),
  'viper:E': entry('zone', { radiusMeters: 4 }),
  'viper:X': entry('smoke', { radiusMeters: 7, smokeIconRatio: 2.4 }),

  'omen:C': entry('cone', { lengthMeters: 11, angleDeg: 32 }),
  'omen:Q': entry('smoke', { radiusMeters: 5, smokeIconRatio: 2.4 }),
  'omen:E': entry('marker'),
  'omen:X': entry('marker'),

  'astra:C': entry('zone', { radiusMeters: 4.5 }),
  'astra:Q': entry('smoke', { radiusMeters: 4.5, smokeIconRatio: 2.45 }),
  'astra:E': entry('zone', { radiusMeters: 4.5 }),
  'astra:X': entry('wall', { lengthMeters: 14, widthMeters: 0.8 }),

  'harbor:C': entry('wall', { lengthMeters: 10, widthMeters: 1 }),
  'harbor:Q': entry('smoke', { radiusMeters: 5, smokeIconRatio: 2.4 }),
  'harbor:E': entry('zone', { radiusMeters: 4 }),
  'harbor:X': entry('wall', { lengthMeters: 14, widthMeters: 1 }),

  'clove:C': entry('zone', { radiusMeters: 4 }),
  'clove:Q': entry('smoke', { radiusMeters: 4.5, smokeIconRatio: 2.4 }),
  'clove:E': entry('marker'),
  'clove:X': entry('marker'),

  'miks:C': entry('marker'),
  'miks:Q': entry('smoke', { radiusMeters: 4.5, smokeIconRatio: 2.4 }),
  'miks:E': entry('zone', { radiusMeters: 4 }),
  'miks:X': entry('zone', { radiusMeters: 6 }),

  'sova:C': entry('zone', { radiusMeters: 3.6 }),
  'sova:Q': entry('cone', { lengthMeters: 14, angleDeg: 24 }),
  'sova:E': entry('marker', { ringMeters: 5 }),
  'sova:X': entry('cone', { lengthMeters: 20, angleDeg: 12 }),

  'breach:C': entry('cone', { lengthMeters: 10, angleDeg: 52 }),
  'breach:Q': entry('cone', { lengthMeters: 14, angleDeg: 18 }),
  'breach:E': entry('cone', { lengthMeters: 14, angleDeg: 16 }),
  'breach:X': entry('cone', { lengthMeters: 16, angleDeg: 46 }),

  'skye:C': entry('cone', { lengthMeters: 10, angleDeg: 35 }),
  'skye:Q': entry('cone', { lengthMeters: 10, angleDeg: 52 }),
  'skye:E': entry('zone', { radiusMeters: 4.5 }),
  'skye:X': entry('marker', { ringMeters: 4 }),

  'kayo:C': entry('cone', { lengthMeters: 10, angleDeg: 52 }),
  'kayo:Q': entry('zone', { radiusMeters: 4 }),
  'kayo:E': entry('zone', { radiusMeters: 4 }),
  'kayo:X': entry('zone', { radiusMeters: 7 }),

  'fade:C': entry('zone', { radiusMeters: 4 }),
  'fade:Q': entry('zone', { radiusMeters: 4 }),
  'fade:E': entry('cone', { lengthMeters: 10, angleDeg: 30 }),
  'fade:X': entry('zone', { radiusMeters: 8 }),

  'gekko:C': entry('cone', { lengthMeters: 10, angleDeg: 28 }),
  'gekko:Q': entry('cone', { lengthMeters: 9, angleDeg: 52 }),
  'gekko:E': entry('zone', { radiusMeters: 5 }),
  'gekko:X': entry('cone', { lengthMeters: 12, angleDeg: 32 }),

  'tejo:C': entry('zone', { radiusMeters: 4 }),
  'tejo:Q': entry('zone', { radiusMeters: 5 }),
  'tejo:E': entry('cone', { lengthMeters: 14, angleDeg: 20 }),
  'tejo:X': entry('zone', { radiusMeters: 7 }),

  'sage:C': entry('zone', { radiusMeters: 4 }),
  'sage:Q': entry('marker'),
  'sage:E': entry('wall', { lengthMeters: 9, widthMeters: 0.9 }),
  'sage:X': entry('marker'),

  'cypher:C': entry('smoke', { radiusMeters: 3 }),
  'cypher:Q': entry('marker', { ringMeters: 5 }),
  'cypher:E': entry('marker'),
  'cypher:X': entry('marker'),

  'killjoy:C': entry('marker', { ringMeters: 4 }),
  'killjoy:Q': entry('marker', { ringMeters: 6 }),
  'killjoy:E': entry('zone', { radiusMeters: 4 }),
  'killjoy:X': entry('zone', { radiusMeters: 7 }),

  'chamber:C': entry('marker'),
  'chamber:Q': entry('marker', { ringMeters: 5 }),
  'chamber:E': entry('marker', { ringMeters: 6 }),
  'chamber:X': entry('marker', { ringMeters: 4 }),

  'deadlock:C': entry('zone', { radiusMeters: 4 }),
  'deadlock:Q': entry('zone', { radiusMeters: 4 }),
  'deadlock:E': entry('wall', { lengthMeters: 10, widthMeters: 0.8 }),
  'deadlock:X': entry('cone', { lengthMeters: 14, angleDeg: 18 }),

  'vyse:C': entry('marker'),
  'vyse:Q': entry('cone', { lengthMeters: 9, angleDeg: 46 }),
  'vyse:E': entry('zone', { radiusMeters: 4 }),
  'vyse:X': entry('zone', { radiusMeters: 6 }),

  'veto:C': entry('zone', { radiusMeters: 4 }),
  'veto:Q': entry('marker', { ringMeters: 5 }),
  'veto:E': entry('marker', { ringMeters: 5 }),
  'veto:X': entry('marker'),
}

function mergeConfig(
  shape: TacticalShapeType,
  entryConfig?: AbilityShapeConfig,
): AbilityShapeConfig {
  const base = DEFAULTS[shape]
  if (entryConfig && entryConfig.shape === shape) {
    return { ...base, ...entryConfig, shape }
  }
  return { ...base, shape, color: entryConfig?.color ?? base.color }
}

export function getAbilityShapeConfig(
  agentName: string,
  slot: AbilitySlot,
  _abilityName = '',
): AbilityShapeConfig {
  const known = ABILITY_SHAPES[abilityUuidFor(agentName, slot)]
  const shape = known?.shape ?? 'marker'
  return mergeConfig(shape, known)
}

export function getAbilityShapeForToken(token: {
  abilityUuid?: string
  abilityShape?: TacticalShapeType
}): AbilityShapeConfig {
  const known = token.abilityUuid
    ? ABILITY_SHAPES[token.abilityUuid]
    : undefined
  const shape = token.abilityShape ?? known?.shape ?? 'marker'
  return mergeConfig(shape, known)
}

export function metersToPixels(
  meters: number,
  size: { x: number; y: number },
  scale: MapScale,
) {
  const perMeterX = 100 * Math.abs(scale.xMultiplier) * size.x
  const perMeterY = 100 * Math.abs(scale.yMultiplier) * size.y
  return meters * ((perMeterX + perMeterY) / 2)
}
