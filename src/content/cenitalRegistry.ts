export function slugifyCenital(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function buildCenitalRegistry(
  entries: Array<[string, string]>,
): Record<string, string> {
  const registry: Record<string, string> = {}
  const svgKeys = new Set<string>()

  for (const [path, url] of entries) {
    const file = path.split('/').pop() ?? ''
    const raw = file.replace(/\.[^.]+$/, '')
    const name = raw.replace(/[_-]?cenital$/i, '')
    const key = slugifyCenital(name)
    const isSvg = /\.svg$/i.test(path)

    if (isSvg) {
      if (!svgKeys.has(key)) {
        registry[key] = url
        svgKeys.add(key)
      }
      continue
    }

    if (svgKeys.has(key)) continue

    const capitalized = name[0] === name[0].toUpperCase()
    if (!registry[key] || capitalized) {
      registry[key] = url
    }
  }

  return registry
}
