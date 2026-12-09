function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const modules = import.meta.glob(
  '../assets/maps_cenitals/*.{png,jpg,jpeg,webp,avif}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>

const cenitalImages: Record<string, string> = {}

for (const [path, url] of Object.entries(modules)) {
  const file = path.split('/').pop() ?? ''
  const raw = file.replace(/\.[^.]+$/, '')
  const name = raw.replace(/[_-]?cenital$/i, '')
  cenitalImages[slugify(name)] = url
}

export function getCenitalImage(name: string): string | undefined {
  return cenitalImages[slugify(name)]
}

export function hasCenitalImage(name: string): boolean {
  return Boolean(getCenitalImage(name))
}
