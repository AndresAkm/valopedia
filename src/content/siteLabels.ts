export type SiteLabel = {
  label: string
  x: number
  y: number
}

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const SITE_LABELS: Record<string, SiteLabel[]> = {
  bind: [
    { label: 'B', x: 0.3008, y: 0.2716 },
    { label: 'A', x: 0.6103, y: 0.3142 },
  ],
  abyss: [
    { label: 'B', x: 0.2291, y: 0.3853 },
    { label: 'A', x: 0.8207, y: 0.3902 },
  ],
  corrode: [
    { label: 'B', x: 0.3025, y: 0.3951 },
    { label: 'A', x: 0.7229, y: 0.3951 },
  ],
  haven: [
    { label: 'C', x: 0.2612, y: 0.3598 },
    { label: 'B', x: 0.5197, y: 0.3878 },
    { label: 'A', x: 0.7999, y: 0.3598 },
  ],
  lotus: [
    { label: 'C', x: 0.218, y: 0.465 },
    { label: 'B', x: 0.4547, y: 0.431 },
    { label: 'A', x: 0.7713, y: 0.2801 },
  ],
  summit: [
    { label: 'B', x: 0.2366, y: 0.3002 },
    { label: 'A', x: 0.7917, y: 0.4699 },
  ],
  sunset: [
    { label: 'B', x: 0.1995, y: 0.3999 },
    { label: 'A', x: 0.6904, y: 0.4151 },
  ],
}

export function getSiteLabels(name: string): SiteLabel[] {
  return SITE_LABELS[normalize(name)] ?? []
}
