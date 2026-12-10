import type {
  RoomMember,
  RoomPresencePayload,
  RoomProfile,
} from '../types/room'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6
const PROFILE_STORAGE_KEY = 'valopedia.room.profile.v1'

export const ROOM_CURSOR_COLORS = [
  '#ff4655',
  '#4c9aff',
  '#e0a24b',
  '#4cd97b',
  '#a678ff',
  '#ff8a5c',
] as const

export function roundCoord(value: number): number {
  return Math.round(value * 10000) / 10000
}

export function roundAngle(value: number): number {
  return Math.round(value * 10) / 10
}

export function generateRoomCode(length = CODE_LENGTH): string {
  let code = ''
  const bytes =
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
      ? crypto.getRandomValues(new Uint8Array(length))
      : null

  for (let i = 0; i < length; i++) {
    const idx = bytes
      ? bytes[i] % CODE_ALPHABET.length
      : Math.floor(Math.random() * CODE_ALPHABET.length)
    code += CODE_ALPHABET[idx]
  }
  return code
}

export function normalizeRoomCode(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
  if (cleaned.length < 4 || cleaned.length > 24) return null
  return cleaned
}

export function parseRoomCode(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  if (trimmed.includes('room=')) {
    try {
      const asUrl =
        trimmed.startsWith('http://') || trimmed.startsWith('https://')
          ? new URL(trimmed)
          : new URL(trimmed, 'https://valopedia.local')
      const fromSearch = asUrl.searchParams.get('room')
      if (fromSearch) return normalizeRoomCode(fromSearch)

      const hashQueryIndex = asUrl.hash.indexOf('?')
      if (hashQueryIndex >= 0) {
        const hashParams = new URLSearchParams(asUrl.hash.slice(hashQueryIndex))
        const fromHash = hashParams.get('room')
        if (fromHash) return normalizeRoomCode(fromHash)
      }
    } catch {
      const match = /[?&]room=([^&#]+)/i.exec(trimmed)
      if (match?.[1]) return normalizeRoomCode(decodeURIComponent(match[1]))
    }
  }

  return normalizeRoomCode(trimmed)
}

export function readRoomFromLocation(
  search: string,
  hash: string,
): string | null {
  if (search) {
    const params = new URLSearchParams(search)
    const code = params.get('room')
    if (code) return normalizeRoomCode(code)
  }

  const queryIndex = hash.indexOf('?')
  if (queryIndex >= 0) {
    const hashParams = new URLSearchParams(hash.slice(queryIndex))
    const code = hashParams.get('room')
    if (code) return normalizeRoomCode(code)
  }

  return null
}

export function buildRoomShareUrl(
  origin: string,
  pathname: string,
  code: string,
): string {
  const cleanOrigin = origin.replace(/\/+$/, '')
  const cleanPath = pathname || '/'
  return `${cleanOrigin}${cleanPath}?room=${encodeURIComponent(code)}#/tablero`
}

function isPresenceEntry(value: unknown): value is RoomPresencePayload {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    typeof v.name === 'string' &&
    typeof v.color === 'string' &&
    typeof v.activeStepIndex === 'number' &&
    typeof v.joinedAt === 'number'
  )
}

export function resolveMembersWithRoles(
  presenceState: Record<string, unknown[]>,
): RoomMember[] {
  const byId = new Map<string, RoomPresencePayload>()

  for (const entries of Object.values(presenceState)) {
    if (!Array.isArray(entries)) continue
    for (const entry of entries) {
      if (!isPresenceEntry(entry)) continue
      const existing = byId.get(entry.id)
      if (!existing || entry.joinedAt <= existing.joinedAt) {
        byId.set(entry.id, {
          id: entry.id,
          name: entry.name,
          color: entry.color,
          activeStepIndex: entry.activeStepIndex,
          joinedAt: entry.joinedAt,
          isCreator: Boolean(entry.isCreator),
        })
      }
    }
  }

  const sorted = Array.from(byId.values()).sort((a, b) => {
    if (a.isCreator !== b.isCreator) return a.isCreator ? -1 : 1
    if (a.joinedAt !== b.joinedAt) return a.joinedAt - b.joinedAt
    return a.id.localeCompare(b.id)
  })

  return sorted.map((member, index) => ({
    ...member,
    role: index === 0 ? 'host' : 'member',
  }))
}

export interface ThrottledFn<T extends unknown[]> {
  (...args: T): void
  cancel: () => void
}

export function throttle<T extends unknown[]>(
  fn: (...args: T) => void,
  waitMs: number,
): ThrottledFn<T> {
  let lastCall = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  let pendingArgs: T | null = null

  const throttled = (...args: T) => {
    const now = Date.now()
    const remaining = waitMs - (now - lastCall)
    if (remaining <= 0) {
      if (timer !== null) {
        clearTimeout(timer)
        timer = null
      }
      lastCall = now
      pendingArgs = null
      fn(...args)
      return
    }

    pendingArgs = args
    if (timer === null) {
      timer = setTimeout(() => {
        timer = null
        lastCall = Date.now()
        const latest = pendingArgs
        pendingArgs = null
        if (latest) fn(...latest)
      }, remaining)
    }
  }

  throttled.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
    pendingArgs = null
  }

  return throttled
}

export function getDefaultRoomProfile(): RoomProfile {
  const index = Math.floor(Math.random() * ROOM_CURSOR_COLORS.length)
  return {
    name: 'Agente',
    color: ROOM_CURSOR_COLORS[index],
  }
}

export function loadRoomProfile(): RoomProfile {
  const fallback = getDefaultRoomProfile()
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<RoomProfile>
    const name =
      typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name.trim().slice(0, 24)
        : fallback.name
    const color =
      typeof parsed.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(parsed.color)
        ? parsed.color
        : fallback.color
    return { name, color }
  } catch {
    return fallback
  }
}

export function saveRoomProfile(profile: RoomProfile): void {
  try {
    window.localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        name: profile.name.trim().slice(0, 24) || 'Agente',
        color: profile.color,
      }),
    )
  } catch {
    /* ignore storage failures */
  }
}
