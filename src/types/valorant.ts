export type Role = 'Duelista' | 'Controlador' | 'Iniciador' | 'Centinela'

export type WeaponCategory =
  | 'Pistolas'
  | 'Subfusiles'
  | 'Escopetas'
  | 'Rifles'
  | 'Francotiradores'
  | 'Pesadas'

export interface Ability {
  slot: 'C' | 'Q' | 'E' | 'X'
  name: string
  description: string
}

export interface Agent {
  name: string
  role: Role
  origin: string
  signature: string
  lore: string
  quote: string
  abilities: Ability[]
}

export interface GameMap {
  name: string
  location: string
  sites: string[]
  note: string
  description: string
}

export interface WeaponStats {
  fireRate: number
  penetration: number
  magazine: number
}

export interface WeaponDamage {
  head: number
  body: number
  legs: number
}

export interface Weapon {
  id: string
  name: string
  category: WeaponCategory
  price: number
  description: string
  image: string
  damage: WeaponDamage
  stats: WeaponStats
}

export interface RankTier {
  name: string
  subtiers: number
  note: string
}
