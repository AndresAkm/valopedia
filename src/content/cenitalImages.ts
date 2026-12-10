import {
  buildCenitalRegistry,
  slugifyCenital,
} from './cenitalRegistry'

const modules = import.meta.glob(
  '../assets/maps_cenitals/*.{png,jpg,jpeg,webp,avif,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>

const cenitalImages = buildCenitalRegistry(Object.entries(modules))

export function getCenitalImage(name: string): string | undefined {
  return cenitalImages[slugifyCenital(name)]
}

export function hasCenitalImage(name: string): boolean {
  return Boolean(getCenitalImage(name))
}
