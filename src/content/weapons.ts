import type { Weapon, WeaponCategory } from '../types/valorant'

export const weaponCategories: WeaponCategory[] = [
  'Pistolas',
  'Subfusiles',
  'Escopetas',
  'Rifles',
  'Francotiradores',
  'Pesadas',
]

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const gunModules = import.meta.glob(
  '../assets/guns/*.{png,jpg,jpeg,webp,avif}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>

const gunImages: Record<string, string> = {}

for (const [path, url] of Object.entries(gunModules)) {
  const file = path.split('/').pop() ?? ''
  gunImages[slugify(file.replace(/\.[^.]+$/, ''))] = url
}

type RawWeapon = Omit<Weapon, 'image'>

const RAW: RawWeapon[] = [
  {
    id: 'classic',
    name: 'Classic',
    category: 'Pistolas',
    price: 0,
    description:
      'La pistola de serie. Gratis cada ronda y fiable en distancias cortas.',
    damage: { head: 78, body: 26, legs: 22 },
    stats: { fireRate: 6.75, penetration: 1, magazine: 12 },
  },
  {
    id: 'shorty',
    name: 'Shorty',
    category: 'Pistolas',
    price: 150,
    description: 'Escopeta de bolsillo. Barata, salvaje y letal a quemarropa.',
    damage: { head: 18, body: 12, legs: 10 },
    stats: { fireRate: 3.33, penetration: 1, magazine: 2 },
  },
  {
    id: 'frenzy',
    name: 'Frenzy',
    category: 'Pistolas',
    price: 450,
    description: 'Ráfaga automática para rondas agresivas a corta distancia.',
    damage: { head: 78, body: 26, legs: 22 },
    stats: { fireRate: 10, penetration: 1, magazine: 13 },
  },
  {
    id: 'ghost',
    name: 'Ghost',
    category: 'Pistolas',
    price: 500,
    description:
      'Silenciada y precisa. Ideal para rondas económicas y sigilosas.',
    damage: { head: 105, body: 30, legs: 25 },
    stats: { fireRate: 6.75, penetration: 2, magazine: 15 },
  },
  {
    id: 'bandit',
    name: 'Bandit',
    category: 'Pistolas',
    price: 600,
    description:
      'Pistola semiautomática de precisión. Mortal a la cabeza a corta y media distancia.',
    damage: { head: 152, body: 39, legs: 33 },
    stats: { fireRate: 5.1, penetration: 2, magazine: 8 },
  },
  {
    id: 'sheriff',
    name: 'Sheriff',
    category: 'Pistolas',
    price: 800,
    description:
      'Un disparo que castiga la puntería. Mata de un tiro a la cabeza.',
    damage: { head: 160, body: 55, legs: 46 },
    stats: { fireRate: 4, penetration: 3, magazine: 6 },
  },
  {
    id: 'stinger',
    name: 'Stinger',
    category: 'Subfusiles',
    price: 1100,
    description: 'Cadencia altísima por poco dinero, para sorprender de cerca.',
    damage: { head: 67, body: 27, legs: 23 },
    stats: { fireRate: 16, penetration: 1, magazine: 20 },
  },
  {
    id: 'spectre',
    name: 'Spectre',
    category: 'Subfusiles',
    price: 1600,
    description: 'Equilibrio entre precio, control y movilidad en ráfaga.',
    damage: { head: 78, body: 26, legs: 22 },
    stats: { fireRate: 13.33, penetration: 2, magazine: 30 },
  },
  {
    id: 'bucky',
    name: 'Bucky',
    category: 'Escopetas',
    price: 850,
    description: 'Presión constante en pasillos y esquinas cerradas.',
    damage: { head: 40, body: 20, legs: 17 },
    stats: { fireRate: 1.1, penetration: 1, magazine: 5 },
  },
  {
    id: 'judge',
    name: 'Judge',
    category: 'Escopetas',
    price: 1850,
    description: 'Devastadora de cerca: perdigones con cadencia automática.',
    damage: { head: 85, body: 34, legs: 28 },
    stats: { fireRate: 3.5, penetration: 1, magazine: 7 },
  },
  {
    id: 'bulldog',
    name: 'Bulldog',
    category: 'Rifles',
    price: 2050,
    description: 'Rifle económico con mira secundaria y buena cadencia.',
    damage: { head: 116, body: 35, legs: 30 },
    stats: { fireRate: 9.15, penetration: 2, magazine: 24 },
  },
  {
    id: 'guardian',
    name: 'Guardian',
    category: 'Rifles',
    price: 2250,
    description: 'Semiautomático de precisión. Un tiro a la cabeza, una baja.',
    damage: { head: 195, body: 65, legs: 55 },
    stats: { fireRate: 5.25, penetration: 3, magazine: 12 },
  },
  {
    id: 'phantom',
    name: 'Phantom',
    category: 'Rifles',
    price: 2900,
    description:
      'Silenciado y estable. Perfecto para ráfagas y control de humo.',
    damage: { head: 156, body: 39, legs: 33 },
    stats: { fireRate: 11, penetration: 2, magazine: 30 },
  },
  {
    id: 'vandal',
    name: 'Vandal',
    category: 'Rifles',
    price: 2900,
    description: 'Un disparo a la cabeza a cualquier distancia. La referencia.',
    damage: { head: 160, body: 40, legs: 34 },
    stats: { fireRate: 9.75, penetration: 2, magazine: 25 },
  },
  {
    id: 'warden',
    name: 'Warden',
    category: 'Rifles',
    price: 2900,
    description:
      'Rifle automático con mira 2x. Domina los ángulos largos sin recurrir al francotirador.',
    damage: { head: 200, body: 50, legs: 42 },
    stats: { fireRate: 7, penetration: 3, magazine: 18 },
  },
  {
    id: 'marshal',
    name: 'Marshal',
    category: 'Francotiradores',
    price: 950,
    description: 'Cerrojo ligero y asequible para abrir ángulos largos.',
    damage: { head: 202, body: 101, legs: 85 },
    stats: { fireRate: 1.5, penetration: 2, magazine: 5 },
  },
  {
    id: 'outlaw',
    name: 'Outlaw',
    category: 'Francotiradores',
    price: 2400,
    description: 'Doble cañón que perfora a dos enemigos alineados.',
    damage: { head: 238, body: 140, legs: 119 },
    stats: { fireRate: 2.75, penetration: 3, magazine: 2 },
  },
  {
    id: 'operator',
    name: 'Operator',
    category: 'Francotiradores',
    price: 4700,
    description: 'El francotirador pesado. Un impacto y controlas la zona.',
    damage: { head: 255, body: 150, legs: 127 },
    stats: { fireRate: 0.75, penetration: 3, magazine: 5 },
  },
  {
    id: 'ares',
    name: 'Ares',
    category: 'Pesadas',
    price: 1600,
    description: 'Ametralladora que acelera al disparar y supone fuego.',
    damage: { head: 72, body: 30, legs: 25 },
    stats: { fireRate: 13, penetration: 2, magazine: 50 },
  },
  {
    id: 'odin',
    name: 'Odin',
    category: 'Pesadas',
    price: 3200,
    description: 'Supresión total con cadencia creciente y cargador enorme.',
    damage: { head: 95, body: 30, legs: 25 },
    stats: { fireRate: 12, penetration: 3, magazine: 100 },
  },
]

export const weapons: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  image: gunImages[slugify(weapon.name)] ?? '',
}))

export function getWeaponImage(name: string): string | undefined {
  return gunImages[slugify(name)]
}
