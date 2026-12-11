import { useCallback, useMemo, useReducer } from 'react'
import type {
  BoardContent,
  BoardMode,
  BoardStroke,
  BoardToken,
  Vec2,
} from '../types/board'
import { invertBoardContent } from '../lib/boardOrientation'
import { createHistoryOp, type HistoryOp } from '../lib/boardHistory'
import {
  cloneStep,
  createEmptyContent,
  stepFromTokens,
  tokensOf,
} from '../lib/boardSequence'

const HISTORY_LIMIT = 80

const EMPTY: BoardContent = createEmptyContent()

function trim(past: HistoryOp[]) {
  return past.length > HISTORY_LIMIT
    ? past.slice(past.length - HISTORY_LIMIT)
    : past
}

function clampIndex(value: number, length: number) {
  if (length <= 0) return 0
  return Math.min(length - 1, Math.max(0, Math.trunc(value) || 0))
}

function replaceStep(
  steps: BoardContent['steps'],
  index: number,
  step: BoardContent['steps'][number],
) {
  const next = steps.slice()
  next[index] = step
  return next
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

function mapActiveTokens(
  prev: BoardContent,
  fn: (tokens: BoardToken[]) => BoardToken[],
): BoardContent {
  const index = clampIndex(prev.activeStepIndex, prev.steps.length)
  const step = prev.steps[index]
  return {
    ...prev,
    steps: replaceStep(
      prev.steps,
      index,
      stepFromTokens(step, fn(tokensOf(step))),
    ),
  }
}

function mapActiveDrawings(
  prev: BoardContent,
  fn: (drawings: BoardStroke[]) => BoardStroke[],
): BoardContent {
  const index = clampIndex(prev.activeStepIndex, prev.steps.length)
  const step = prev.steps[index]
  return {
    ...prev,
    steps: replaceStep(prev.steps, index, {
      ...step,
      drawings: fn(step.drawings),
    }),
  }
}

type Action =
  | { type: 'commit'; update: (prev: BoardContent) => BoardContent }
  | { type: 'live'; update: (prev: BoardContent) => BoardContent }
  | { type: 'navigate'; update: (prev: BoardContent) => BoardContent }
  | { type: 'begin' }
  | { type: 'end' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset' }
  | { type: 'load'; content: BoardContent }
  | { type: 'remote'; content: BoardContent }

type State = {
  present: BoardContent
  past: HistoryOp[]
  future: HistoryOp[]
  gesture: BoardContent | null
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'commit': {
      const next = action.update(state.present)
      const op = createHistoryOp(state.present, next)
      if (!op) return state
      return {
        present: next,
        past: trim([...state.past, op]),
        future: [],
        gesture: null,
      }
    }
    case 'live':
      return { ...state, present: action.update(state.present) }
    case 'navigate':
      return { ...state, present: action.update(state.present), gesture: null }
    case 'begin':
      return { ...state, gesture: state.present }
    case 'end': {
      const gesture = state.gesture
      if (!gesture) return state
      const op = createHistoryOp(gesture, state.present)
      if (!op) return { ...state, gesture: null }
      return {
        present: state.present,
        past: trim([...state.past, op]),
        future: [],
        gesture: null,
      }
    }
    case 'undo': {
      if (state.past.length === 0) return state
      const op = state.past[state.past.length - 1]
      return {
        present: op.undo(state.present),
        past: state.past.slice(0, -1),
        future: [op, ...state.future],
        gesture: null,
      }
    }
    case 'redo': {
      if (state.future.length === 0) return state
      const op = state.future[0]
      return {
        present: op.redo(state.present),
        past: trim([...state.past, op]),
        future: state.future.slice(1),
        gesture: null,
      }
    }
    case 'reset':
      return {
        present: createEmptyContent(),
        past: [],
        future: [],
        gesture: null,
      }
    case 'load':
      return {
        present: action.content,
        past: [],
        future: [],
        gesture: null,
      }
    case 'remote':
      return {
        ...state,
        present: action.content,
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
      update: (prev) => mapActiveTokens(prev, (tokens) => [...tokens, token]),
    })
  }, [])

  const removeToken = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) =>
        mapActiveTokens(prev, (tokens) =>
          tokens.filter((token) => token.id !== id),
        ),
    })
  }, [])

  const removeAgent = useCallback((agentId: string) => {
    dispatch({
      type: 'commit',
      update: (prev) =>
        mapActiveTokens(prev, (tokens) =>
          tokens.filter(
            (token) =>
              token.id !== agentId &&
              token.agentId !== agentId &&
              token.agentInstanceId !== agentId,
          ),
        ),
    })
  }, [])

  const moveToken = useCallback((id: string, pos: Vec2) => {
    dispatch({
      type: 'live',
      update: (prev) =>
        mapActiveTokens(prev, (tokens) =>
          tokens.map((token) =>
            token.id === id ? patchToken(token, { pos }) : token,
          ),
        ),
    })
  }, [])

  const updateToken = useCallback((id: string, patch: Partial<BoardToken>) => {
    dispatch({
      type: 'live',
      update: (prev) =>
        mapActiveTokens(prev, (tokens) =>
          tokens.map((token) =>
            token.id === id ? patchToken(token, patch) : token,
          ),
        ),
    })
  }, [])

  const commitToken = useCallback((id: string, patch: Partial<BoardToken>) => {
    dispatch({
      type: 'commit',
      update: (prev) =>
        mapActiveTokens(prev, (tokens) =>
          tokens.map((token) =>
            token.id === id ? patchToken(token, patch) : token,
          ),
        ),
    })
  }, [])

  const addStroke = useCallback((stroke: BoardStroke) => {
    dispatch({
      type: 'commit',
      update: (prev) =>
        mapActiveDrawings(prev, (drawings) => [...drawings, stroke]),
    })
  }, [])

  const removeStroke = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) =>
        mapActiveDrawings(prev, (drawings) =>
          drawings.filter((stroke) => stroke.id !== id),
        ),
    })
  }, [])

  const clear = useCallback(() => {
    dispatch({ type: 'commit', update: () => createEmptyContent() })
  }, [])

  const invert = useCallback(() => {
    dispatch({ type: 'commit', update: invertBoardContent })
  }, [])

  const addStep = useCallback(() => {
    dispatch({
      type: 'commit',
      update: (prev) => {
        const index = clampIndex(prev.activeStepIndex, prev.steps.length)
        const current = prev.steps[index]
        const step = cloneStep(current, `Paso ${index + 2}`)
        const steps = prev.steps.slice()
        steps.splice(index + 1, 0, step)
        return { ...prev, steps, activeStepIndex: index + 1 }
      },
    })
  }, [])

  const duplicateStep = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => {
        const index = prev.steps.findIndex((step) => step.id === id)
        if (index < 0) return prev
        const source = prev.steps[index]
        const step = cloneStep(source, `${source.name} (copia)`, source.tag)
        const steps = prev.steps.slice()
        steps.splice(index + 1, 0, step)
        return { ...prev, steps, activeStepIndex: index + 1 }
      },
    })
  }, [])

  const renameStep = useCallback((id: string, name: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        steps: prev.steps.map((step) =>
          step.id === id ? { ...step, name } : step,
        ),
      }),
    })
  }, [])

  const setStepTag = useCallback((id: string, tag: string | undefined) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({
        ...prev,
        steps: prev.steps.map((step) =>
          step.id === id ? { ...step, tag: tag ? tag : undefined } : step,
        ),
      }),
    })
  }, [])

  const removeStep = useCallback((id: string) => {
    dispatch({
      type: 'commit',
      update: (prev) => {
        if (prev.steps.length <= 1) return prev
        const index = prev.steps.findIndex((step) => step.id === id)
        if (index < 0) return prev
        const steps = prev.steps.filter((step) => step.id !== id)
        let activeStepIndex = prev.activeStepIndex
        if (activeStepIndex >= index) {
          activeStepIndex = Math.max(0, activeStepIndex - 1)
        }
        activeStepIndex = Math.min(activeStepIndex, steps.length - 1)
        return { ...prev, steps, activeStepIndex }
      },
    })
  }, [])

  const setActiveStep = useCallback((index: number) => {
    dispatch({
      type: 'navigate',
      update: (prev) => ({
        ...prev,
        activeStepIndex: clampIndex(index, prev.steps.length),
      }),
    })
  }, [])

  const setMode = useCallback((mode: BoardMode) => {
    dispatch({
      type: 'commit',
      update: (prev) => ({ ...prev, mode }),
    })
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
  const applyRemote = useCallback(
    (content: BoardContent) => dispatch({ type: 'remote', content }),
    [],
  )

  const active =
    state.present.steps[
      clampIndex(state.present.activeStepIndex, state.present.steps.length)
    ]
  const tokens = useMemo(() => (active ? tokensOf(active) : []), [active])

  return {
    content: state.present,
    tokens,
    strokes: active ? active.drawings : [],
    steps: state.present.steps,
    activeStepIndex: state.present.activeStepIndex,
    rotated: state.present.rotated,
    mode: state.present.mode,
    isGesturing: state.gesture !== null,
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
    addStep,
    duplicateStep,
    renameStep,
    setStepTag,
    removeStep,
    setActiveStep,
    setMode,
    undo,
    redo,
    beginGesture,
    endGesture,
    reset,
    load,
    applyRemote,
  }
}
