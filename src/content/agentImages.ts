function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const modules = import.meta.glob(
  '../assets/agents/*.{png,jpg,jpeg,webp,avif}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>

const agentImages: Record<string, string> = {}

for (const [path, url] of Object.entries(modules)) {
  const file = path.split('/').pop() ?? ''
  const name = file.replace(/\.[^.]+$/, '')
  agentImages[slugify(name)] = url
}

export function getAgentImage(name: string): string | undefined {
  return agentImages[slugify(name)]
}
