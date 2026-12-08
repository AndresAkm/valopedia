import type { BoardContent } from '../types/board'

const STORAGE_PREFIX = 'valopedia.board.v1.'
const STORAGE_VERSION = 1

const EMPTY: BoardContent = { tokens: [], strokes: [], rotated: false }

function key(mapName: string) {
  return `${STORAGE_PREFIX}${mapName}`
}

function isContent(value: unknown): value is BoardContent {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Array.isArray(record.tokens) && Array.isArray(record.strokes)
}

export function loadBoard(mapName: string): BoardContent {
  try {
    const raw = window.localStorage.getItem(key(mapName))
    if (!raw) return EMPTY
    const parsed: unknown = JSON.parse(raw)
    const record =
      parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : null
    const content = record?.content ?? parsed
    if (isContent(content)) {
      return {
        tokens: content.tokens,
        strokes: content.strokes,
        rotated: content.rotated === true,
      }
    }
  } catch {
    /* storage unavailable or corrupted */
  }
  return EMPTY
}

export function saveBoard(mapName: string, content: BoardContent) {
  try {
    window.localStorage.setItem(
      key(mapName),
      JSON.stringify({
        version: STORAGE_VERSION,
        updatedAt: Date.now(),
        content,
      }),
    )
  } catch {
    /* storage unavailable or full */
  }
}

export function hasSavedBoard(mapName: string) {
  try {
    return window.localStorage.getItem(key(mapName)) !== null
  } catch {
    return false
  }
}
