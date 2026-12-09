type CacheEntry<T> = { ts: number; data: T }

const STORAGE_PREFIX = 'valopedia.api.'
const DEFAULT_TIMEOUT_MS = 9000

function readCache<T>(url: string): CacheEntry<T> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + url)
    if (!raw) return null
    const entry = JSON.parse(raw) as CacheEntry<T>
    if (!entry || typeof entry.ts !== 'number') return null
    return entry
  } catch {
    return null
  }
}

function writeCache<T>(url: string, data: T) {
  try {
    window.localStorage.setItem(
      STORAGE_PREFIX + url,
      JSON.stringify({ ts: Date.now(), data }),
    )
  } catch {
    /* almacenamiento no disponible o lleno */
  }
}

/**
 * Descarga JSON con caché persistente en localStorage.
 * Si hay caché vigente se usa sin red; si la red falla se reutiliza
 * la última copia aunque esté vencida (modo degradado offline).
 */
export async function fetchJsonCached<T>(
  url: string,
  ttlMs: number,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const cached = readCache<T>(url)
  if (cached && Date.now() - cached.ts < ttlMs) {
    return cached.data
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`API error ${response.status}`)
    const data = (await response.json()) as T
    writeCache(url, data)
    return data
  } catch (error) {
    if (cached) return cached.data
    throw error
  } finally {
    clearTimeout(timer)
  }
}
