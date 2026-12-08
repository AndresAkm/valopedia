import { useCallback, useReducer } from 'react'
import type { BoardContent, BoardStroke, BoardToken, Vec2 } from '../types/board'
import { invertBoardContent } from '../lib/boardOrientation'

const HISTORY_LIMIT = 80

const EMPTY: BoardContent = { tokens: [], strokes: [], rotated: false }

function same(a: BoardContent, b: BoardContent) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function trim(past: BoardContent[]) {
  return past.length > HISTORY_LIMIT ? past.slice(past.length - HISTORY_LIMIT) : past
}

function patchToken(token: BoardToken, patch: Partial<BoardToken>): BoardToken {
  const next = { ...token, ...patch }
  if (patch.pos) {
    next.xPercent = patch.pos.x
    next.yPercent = patch.pos.y
  }
  if (patch.rotation !== undefined) {
    next.rotationDeg = patch.rotation
  }
  if (patch.xPercent !== undefined) {
    next.pos = { ...next.pos, x: patch.xPercent }
  }
  if (patch.yPercent !== undefined) {
    next.pos = { ...next.pos, y: patch.yPercent }
  }
  if (patch.rotationDeg !== undefined) {
    next.rotation = patch.rotationDeg
  }
  return next
}

type Action =
  | { type: 'commit'; update: (prev: BoardContent) => BoardContent }
  | { type: 'live'; update: (prev: BoardContent) => BoardContent }
  | { type: 'begin' }
  | { type: 'end' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset' }
  | { type: 'load'; content: BoardContent }

type State = {
  present: BoardContent
  past: BoardContent[]
  future: BoardContent[]
  gesture: BoardContent | null
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'commit':
      return {
        present: action.update(state.present),
        past: trim([...state.past, state.present]),
        future: [],
        gesture: null,
      }
    case 'live':
      return { ...state, present: action.update(state.present) }
    case 'begin':
      return { ...state, gesture: state.present }
    case 'end':
      if (!state.gesture || same(state.gesture, state.present)) {
        return { ...state, gesture: null }
      }
      return {
        present: state.present,
        past: trim([...state.past, state.gesture]),
        future: [],
        gesture: null,
      }
    case 'undo': {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      return {
        present: previous,
        past: state.past.slice(0, -1),
        future: [state.present, ...state.future],
        gesture: null,
      }
    }
    case 'redo': {
      if (state.future.length === 0) return state
      const next = state.future[0]
      return {
        present: next,
        past: [...state.past, state.present],
        future: state.future.slice(1),
        gesture: null,
      }
    }
    case 'reset':
      return { present: EMPTY, past: [], future: [], gesture: null }
    case 'load':
      return {
        present: action.content,
        past: [],
        future: [],
        gesture: null,
      }
  }
}

export function useBoardHistory(initial: BoardContent = EMPTY) {
  const [state, dispatch] = useReducer(reducer, initial, (seed) => ({
    present: seed,
    past: [],
    future: [],
    gesture: null,
  }))

  const addToken = useCallback((token: BoardToken) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({ ...prev, tokens: [...prev.tokens, token] }),
    })
  }, [])

  const removeToken = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        tokens: prev.tokens.filter((token) => token.id !== id),
      }),
    })
  }, [])

  const removeAgent = useCallback((agentId: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        tokens: prev.tokens.filter(
          (token) =>
            token.id !== agentId &&
            token.agentId !== agentId &&
            token.agentInstanceId !== agentId,
        ),
      }),
    })
  }, [])

  const moveToken = useCallback((id: string, pos: Vec2) => {
    dispatch({
      type: 'live',
      update: (prev) => ({
        ...prev,
        tokens: prev.tokens.map((token) =>
          token.id === id ? patchToken(token, { pos }) : token,
        ),
      }),
    })
  }, [])

  const updateToken = useCallback((id: string, patch: Partial<BoardToken>) => {
    dispatch({
      type: 'live',
      update: (prev) => ({
        ...prev,
        tokens: prev.tokens.map((token) =>
          token.id === id ? patchToken(token, patch) : token,
        ),
      }),
    })
  }, [])

  const commitToken = useCallback((id: string, patch: Partial<BoardToken>) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        tokens: prev.tokens.map((token) =>
          token.id === id ? patchToken(token, patch) : token,
        ),
      }),
    })
  }, [])

  const addStroke = useCallback((stroke: BoardStroke) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({ ...prev, strokes: [...prev.strokes, stroke] }),
    })
  }, [])

  const removeStroke = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        strokes: prev.strokes.filter((stroke) => stroke.id !== id),
      }),
    })
  }, [])

  const clear = useCallback(() => {
    dispatch({ type: 'commit', update: () => EMPTY })
  }, [])

  const invert = useCallback(() => {
    dispatch({ type: 'commit', update: invertBoardContent })
  }, [])

  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])
  const beginGesture = useCallback(() => dispatch({ type: 'begin' }), [])
  const endGesture = useCallback(() => dispatch({ type: 'end' }), [])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [])
  const load = useCallback(
    (content: BoardContent) => dispatch({ type: 'load', content }),
    [],
  )

  return {
    tokens: state.present.tokens,
    strokes: state.present.strokes,
    rotated: state.present.rotated ?? false,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    addToken,
    removeToken,
    removeAgent,
    moveToken,
    updateToken,
    commitToken,
    addStroke,
    removeStroke,
    clear,
    invert,
    undo,
    redo,
    beginGesture,
    endGesture,
    reset,
    load,
  }
}
