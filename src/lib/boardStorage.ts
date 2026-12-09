import type { BoardContent } from '../types/board'
import { createEmptyContent, normalizeContent } from './boardSequence'
import { sanitizeContent } from './boardSchema'

const STORAGE_PREFIX = 'valopedia.board.v1.'
const STORAGE_VERSION = 1

function key(mapName: string) {
  return `${STORAGE_PREFIX}${mapName}`
}

export function loadBoard(mapName: string): BoardContent {
  try {
    const raw = window.localStorage.getItem(key(mapName))
    if (!raw) return createEmptyContent()
    const parsed: unknown = JSON.parse(raw)
    const record =
      parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : null
    const content = record?.content ?? parsed
    return sanitizeContent(normalizeContent(content))
  } catch {
    /* storage unavailable or corrupted */
  }
  return createEmptyContent()
}

export function saveBoard(mapName: string, content: BoardContent): boolean {
  try {
    window.localStorage.setItem(
      key(mapName),
      JSON.stringify({
        version: STORAGE_VERSION,
        updatedAt: Date.now(),
        content,
      }),
    )
    return true
  } catch {
    /* storage unavailable or full */
    return false
  }
}

export function hasSavedBoard(mapName: string) {
  try {
    return window.localStorage.getItem(key(mapName)) !== null
  } catch {
    return false
  }
}
