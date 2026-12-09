const CACHE_NAME = 'valopedia-icons-v1'

const prefetched = new Set<string>()

async function openCache(): Promise<Cache | null> {
  if (typeof caches === 'undefined') return null
  try {
    return await caches.open(CACHE_NAME)
  } catch {
    return null
  }
}

async function readCachedBlob(cache: Cache | null, src: string) {
  if (!cache) return null
  try {
    const hit = await cache.match(src)
    if (!hit) return null
    const blob = await hit.blob()
    return blob.size > 0 ? blob : null
  } catch {
    return null
  }
}

/**
 * Obtiene un icono remoto como Blob usando la Cache API como
 * almacenamiento persistente. Evita depender de que el navegador
 * reutilice una respuesta sin cabeceras CORS al exportar.
 */
export async function fetchIconBlob(src: string): Promise<Blob> {
  const cache = await openCache()
  const cached = await readCachedBlob(cache, src)
  if (cached) return cached

  const response = await fetch(src, { mode: 'cors', cache: 'reload' })
  if (!response.ok) {
    throw new Error(`No se pudo cargar la imagen (${response.status})`)
  }
  const blob = await response.blob()
  if (cache && blob.size > 0) {
    try {
      await cache.put(
        src,
        new Response(blob, { headers: { 'Content-Type': blob.type } }),
      )
    } catch {
      /* cuota o cache no disponible */
    }
  }
  return blob
}

/** Precarga un icono en la caché persistente (una sola vez por sesión). */
export function prefetchIcon(src: string) {
  if (prefetched.has(src)) return
  prefetched.add(src)
  void fetchIconBlob(src).catch(() => {
    prefetched.delete(src)
  })
}
