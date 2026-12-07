export type AbilitySlot = 'C' | 'Q' | 'E' | 'X'

export interface AgentAbility {
  slot: AbilitySlot
  name: string
  description: string
  icon: string | null
}

const API_URL =
  'https://valorant-api.com/v1/agents?isPlayableCharacter=true&language=es-MX'

const SLOT_MAP: Record<string, AbilitySlot> = {
  Ability1: 'C',
  Ability2: 'Q',
  Grenade: 'E',
  Ultimate: 'X',
}

const SLOT_ORDER: AbilitySlot[] = ['C', 'Q', 'E', 'X']

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

interface RawAbility {
  slot?: string
  displayName?: string
  description?: string
  displayIcon?: string | null
}

interface RawAgent {
  displayName?: string
  abilities?: RawAbility[]
}

let cache: Record<string, AgentAbility[]> | null = null
let pending: Promise<Record<string, AgentAbility[]>> | null = null

export function fetchAgentAbilities(): Promise<Record<string, AgentAbility[]>> {
  if (cache) return Promise.resolve(cache)
  if (pending) return pending

  pending = fetch(API_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`API error ${response.status}`)
      return response.json()
    })
    .then((payload: { data?: RawAgent[] }) => {
      const map: Record<string, AgentAbility[]> = {}
      for (const agent of payload.data ?? []) {
        const key = agent.displayName ? slugify(agent.displayName) : ''
        if (!key) continue
        const abilities = (agent.abilities ?? [])
          .filter((ability) => ability.slot && SLOT_MAP[ability.slot])
          .map((ability) => ({
            slot: SLOT_MAP[ability.slot as string],
            name: ability.displayName ?? '',
            description: ability.description ?? '',
            icon: ability.displayIcon ?? null,
          }))
          .sort(
            (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot),
          )
        if (abilities.length) map[key] = abilities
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

export function getAgentAbilities(name: string): Promise<AgentAbility[]> {
  return fetchAgentAbilities().then((map) => map[slugify(name)] ?? [])
}
