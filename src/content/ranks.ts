import type { RankTier } from '../types/valorant'

export const ranks: RankTier[] = [
  { name: 'Hierro', subtiers: 3, note: 'El punto de partida.' },
  { name: 'Bronce', subtiers: 3, note: 'Primeros hábitos de equipo.' },
  {
    name: 'Plata',
    subtiers: 3,
    note: 'Puntería y economía empiezan a ordenarse.',
  },
  {
    name: 'Oro',
    subtiers: 3,
    note: 'Rondas ganadas con utilidad, no solo aim.',
  },
  { name: 'Platino', subtiers: 3, note: 'Coordinación constante por rol.' },
  { name: 'Diamante', subtiers: 3, note: 'Ejecución y timing afinados.' },
  {
    name: 'Ascendente',
    subtiers: 3,
    note: 'Lectura de mapa y adaptación rápida.',
  },
  { name: 'Inmortal', subtiers: 3, note: 'Margen de error mínimo.' },
  { name: 'Radiante', subtiers: 1, note: 'La cima: un único grupo.' },
]
