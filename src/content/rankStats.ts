export type RegionId = 'global' | 'eu' | 'na' | 'latam' | 'ap'

export type RankRegion = {
  id: RegionId
  label: string
  values: Record<string, number>
}

export const rankOrder = [
  'Hierro',
  'Bronce',
  'Plata',
  'Oro',
  'Platino',
  'Diamante',
  'Ascendente',
  'Inmortal',
  'Radiante',
]

export const rankRegions: RankRegion[] = [
  {
    id: 'global',
    label: 'Global',
    values: {
      Hierro: 4.3,
      Bronce: 13.9,
      Plata: 19.1,
      Oro: 22.4,
      Platino: 19.3,
      Diamante: 13.1,
      Ascendente: 6.5,
      Inmortal: 1.4,
      Radiante: 0.04,
    },
  },
  {
    id: 'eu',
    label: 'Europa',
    values: {
      Hierro: 4.4,
      Bronce: 14.2,
      Plata: 19.2,
      Oro: 22.1,
      Platino: 19.0,
      Diamante: 13.0,
      Ascendente: 6.6,
      Inmortal: 1.5,
      Radiante: 0.02,
    },
  },
  {
    id: 'na',
    label: 'Norteamérica',
    values: {
      Hierro: 4.5,
      Bronce: 14.3,
      Plata: 19.7,
      Oro: 22.0,
      Platino: 18.7,
      Diamante: 12.9,
      Ascendente: 6.5,
      Inmortal: 1.4,
      Radiante: 0.05,
    },
  },
  {
    id: 'latam',
    label: 'Latinoamérica',
    values: {
      Hierro: 4.8,
      Bronce: 14.0,
      Plata: 19.4,
      Oro: 22.2,
      Platino: 18.8,
      Diamante: 12.8,
      Ascendente: 6.5,
      Inmortal: 1.5,
      Radiante: 0.1,
    },
  },
  {
    id: 'ap',
    label: 'Asia-Pacífico',
    values: {
      Hierro: 4.2,
      Bronce: 13.7,
      Plata: 18.9,
      Oro: 22.7,
      Platino: 19.6,
      Diamante: 13.1,
      Ascendente: 6.4,
      Inmortal: 1.4,
      Radiante: 0.02,
    },
  },
]
