function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const modules = import.meta.glob('../assets/maps/*.{png,jpg,jpeg,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const mapImages: Record<string, string> = {}

for (const [path, url] of Object.entries(modules)) {
  const file = path.split('/').pop() ?? ''
  const name = file.replace(/\.[^.]+$/, '')
  const key = slugify(name)
  const capitalized = name[0] === name[0].toUpperCase()
  if (!mapImages[key] || capitalized) {
    mapImages[key] = url
  }
}

export function getMapImage(name: string): string | undefined {
  return mapImages[slugify(name)]
}
