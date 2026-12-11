import type {
  BoardContent,
  BoardMode,
  BoardStroke,
  BoardToken,
  StrategyStep,
} from '../types/board'
import { stepFromTokens, tokensOf } from './boardSequence'

type StepEntry = { index: number; step: StrategyStep }

type TokenDelta = { id: string; before?: BoardToken; after?: BoardToken }

type StrokeDelta = {
  id: string
  before?: BoardStroke
  after?: BoardStroke
}

type StepDelta = {
  stepId: string
  tokens: TokenDelta[]
  strokes: StrokeDelta[]
  metaChanged: boolean
  nameBefore?: string
  nameAfter?: string
  tagBefore?: string
  tagAfter?: string
}

type ContentDelta = {
  addedSteps: StepEntry[]
  removedSteps: StepEntry[]
  stepDeltas: StepDelta[]
  activeBefore: number
  activeAfter: number
  activeChanged: boolean
  rotatedBefore: boolean
  rotatedAfter: boolean
  rotatedChanged: boolean
  modeBefore: BoardMode
  modeAfter: BoardMode
  modeChanged: boolean
}

export type HistoryOp = {
  undo: (content: BoardContent) => BoardContent
  redo: (content: BoardContent) => BoardContent
}

function same(a: unknown, b: unknown) {
  if (a === b) return true
  return JSON.stringify(a) === JSON.stringify(b)
}

function clampIndex(value: number, length: number) {
  if (length <= 0) return 0
  return Math.min(length - 1, Math.max(0, Math.trunc(value) || 0))
}

function tokenMap(step: StrategyStep) {
  const map = new Map<string, BoardToken>()
  for (const token of tokensOf(step)) map.set(token.id, token)
  return map
}

function strokeMap(step: StrategyStep) {
  const map = new Map<string, BoardStroke>()
  for (const stroke of step.drawings) map.set(stroke.id, stroke)
  return map
}

function diffStep(before: StrategyStep, after: StrategyStep): StepDelta | null {
  const beforeTokens = tokenMap(before)
  const afterTokens = tokenMap(after)
  const tokens: TokenDelta[] = []
  const tokenIds = new Set([...beforeTokens.keys(), ...afterTokens.keys()])
  for (const id of tokenIds) {
    const prev = beforeTokens.get(id)
    const next = afterTokens.get(id)
    if (prev && next && same(prev, next)) continue
    tokens.push({ id, before: prev, after: next })
  }

  const beforeStrokes = strokeMap(before)
  const afterStrokes = strokeMap(after)
  const strokes: StrokeDelta[] = []
  const strokeIds = new Set([...beforeStrokes.keys(), ...afterStrokes.keys()])
  for (const id of strokeIds) {
    const prev = beforeStrokes.get(id)
    const next = afterStrokes.get(id)
    if (prev && next && same(prev, next)) continue
    strokes.push({ id, before: prev, after: next })
  }

  const metaChanged = before.name !== after.name || before.tag !== after.tag
  if (!metaChanged && tokens.length === 0 && strokes.length === 0) return null

  return {
    stepId: before.id,
    tokens,
    strokes,
    metaChanged,
    nameBefore: before.name,
    nameAfter: after.name,
    tagBefore: before.tag,
    tagAfter: after.tag,
  }
}

function diffContent(
  before: BoardContent,
  after: BoardContent,
): ContentDelta | null {
  const beforeById = new Map<string, StepEntry>()
  before.steps.forEach((step, index) => {
    beforeById.set(step.id, { index, step })
  })

  const afterById = new Map<string, StepEntry>()
  after.steps.forEach((step, index) => {
    afterById.set(step.id, { index, step })
  })

  const addedSteps: StepEntry[] = []
  const removedSteps: StepEntry[] = []
  const stepDeltas: StepDelta[] = []

  for (const [id, entry] of afterById) {
    const prev = beforeById.get(id)
    if (!prev) {
      addedSteps.push(entry)
      continue
    }
    const delta = diffStep(prev.step, entry.step)
    if (delta) stepDeltas.push(delta)
  }

  for (const [id, entry] of beforeById) {
    if (!afterById.has(id)) removedSteps.push(entry)
  }

  const activeChanged = before.activeStepIndex !== after.activeStepIndex
  const rotatedChanged = before.rotated !== after.rotated
  const modeChanged = before.mode !== after.mode

  if (
    addedSteps.length === 0 &&
    removedSteps.length === 0 &&
    stepDeltas.length === 0 &&
    !activeChanged &&
    !rotatedChanged &&
    !modeChanged
  ) {
    return null
  }

  return {
    addedSteps,
    removedSteps,
    stepDeltas,
    activeBefore: before.activeStepIndex,
    activeAfter: after.activeStepIndex,
    activeChanged,
    rotatedBefore: before.rotated,
    rotatedAfter: after.rotated,
    rotatedChanged,
    modeBefore: before.mode,
    modeAfter: after.mode,
    modeChanged,
  }
}

function applyTokenDelta(
  step: StrategyStep,
  delta: StepDelta,
  direction: 'undo' | 'redo',
): StrategyStep {
  const map = tokenMap(step)
  for (const token of delta.tokens) {
    const target = direction === 'undo' ? token.before : token.after
    if (target) map.set(token.id, target)
    else map.delete(token.id)
  }
  return stepFromTokens(step, Array.from(map.values()))
}

function applyStrokeDelta(
  step: StrategyStep,
  delta: StepDelta,
  direction: 'undo' | 'redo',
): BoardStroke[] {
  const map = strokeMap(step)
  for (const stroke of delta.strokes) {
    const target = direction === 'undo' ? stroke.before : stroke.after
    if (target) map.set(stroke.id, target)
    else map.delete(stroke.id)
  }
  return Array.from(map.values())
}

function applyStepDelta(
  step: StrategyStep,
  delta: StepDelta,
  direction: 'undo' | 'redo',
): StrategyStep {
  const withTokens = applyTokenDelta(step, delta, direction)
  const drawings = applyStrokeDelta(withTokens, delta, direction)
  if (!delta.metaChanged) return { ...withTokens, drawings }
  return {
    ...withTokens,
    drawings,
    name:
      direction === 'undo'
        ? (delta.nameBefore ?? withTokens.name)
        : (delta.nameAfter ?? withTokens.name),
    tag: direction === 'undo' ? delta.tagBefore : delta.tagAfter,
  }
}

function insertStep(steps: StrategyStep[], entry: StepEntry): StrategyStep[] {
  if (steps.some((step) => step.id === entry.step.id)) return steps
  const index = Math.min(Math.max(0, entry.index), steps.length)
  return [...steps.slice(0, index), entry.step, ...steps.slice(index)]
}

function apply(
  content: BoardContent,
  delta: ContentDelta,
  direction: 'undo' | 'redo',
): BoardContent {
  let steps = content.steps.slice()

  if (direction === 'undo') {
    const added = new Set(delta.addedSteps.map((entry) => entry.step.id))
    steps = steps.filter((step) => !added.has(step.id))
    for (const entry of delta.removedSteps) {
      steps = insertStep(steps, entry)
    }
  } else {
    for (const entry of delta.addedSteps) {
      steps = insertStep(steps, entry)
    }
    const removed = new Set(delta.removedSteps.map((entry) => entry.step.id))
    steps = steps.filter((step) => !removed.has(step.id))
  }

  if (delta.stepDeltas.length > 0) {
    const byId = new Map(delta.stepDeltas.map((item) => [item.stepId, item]))
    steps = steps.map((step) => {
      const stepDelta = byId.get(step.id)
      return stepDelta ? applyStepDelta(step, stepDelta, direction) : step
    })
  }

  const activeStepIndex = clampIndex(
    delta.activeChanged
      ? direction === 'undo'
        ? delta.activeBefore
        : delta.activeAfter
      : content.activeStepIndex,
    steps.length,
  )

  return {
    steps,
    activeStepIndex,
    rotated: delta.rotatedChanged
      ? direction === 'undo'
        ? delta.rotatedBefore
        : delta.rotatedAfter
      : content.rotated,
    mode: delta.modeChanged
      ? direction === 'undo'
        ? delta.modeBefore
        : delta.modeAfter
      : content.mode,
  }
}

export function createHistoryOp(
  before: BoardContent,
  after: BoardContent,
): HistoryOp | null {
  const delta = diffContent(before, after)
  if (!delta) return null
  return {
    undo: (content) => apply(content, delta, 'undo'),
    redo: (content) => apply(content, delta, 'redo'),
  }
}
