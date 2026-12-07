import type { Role } from './valorant'

export type MetaTrend = 'up' | 'down' | 'flat'

export type SideBias = 'atk' | 'def' | 'even'

export type RankFilter = 'todos' | 'alto' | 'medios'

export type FocusFilter = 'resumen' | 'soloq' | 'coordinado'

export type TierId = 'soloq' | 'coordinated'

export interface AgentStat {
  name: string
  role: Role
  winRate: number
  pickRate: number
  kd: number
  trend: MetaTrend
}

export interface CompSlot {
  role: Role
  agents: string[]
}

export interface MapMeta {
  name: string
  focus: string
  side: SideBias
  sideNote: string
  dominantRole: string
  comp: CompSlot[]
  notes: string[]
  roundTips: string[]
}

export interface TierList {
  id: TierId
  label: string
  caption: string
  agents: Array<{ name: string; role: Role }>
}

export interface SynergyGroup {
  role: Role
  agents: string[]
}

export interface Synergy {
  id: string
  title: string
  note: string
  groups: SynergyGroup[]
}

export interface PatchNote {
  tag: string
  title: string
  body: string
}
