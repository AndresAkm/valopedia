import type {
  BoardContent,
  BoardMode,
  BoardStroke,
  BoardToken,
  StrategyStep,
} from '../types/board'
import { createId } from './id'

export const DEFAULT_STEP_NAME = 'Paso 1'

function cloneToken(token: BoardToken): BoardToken {
  return {
    ...token,
    pos: { ...token.pos },
    shape: token.shape ? { ...token.shape } : undefined,
  }
}

function cloneStroke(stroke: BoardStroke): BoardStroke {
  return { ...stroke, points: stroke.points.map((point) => ({ ...point })) }
}

export function emptyStep(name = DEFAULT_STEP_NAME): StrategyStep {
  return {
    id: createId('p'),
    name,
    agents: [],
    abilities: [],
    markers: [],
    drawings: [],
  }
}

export function tokensOf(step: StrategyStep): BoardToken[] {
  return [...step.agents, ...step.abilities, ...step.markers]
}

export function stepFromTokens(
  step: StrategyStep,
  tokens: BoardToken[],
): StrategyStep {
  return {
    ...step,
    agents: tokens.filter((token) => token.kind === 'agent'),
    abilities: tokens.filter((token) => token.kind === 'ability'),
    markers: tokens.filter((token) => token.kind === 'marker'),
  }
}

export function makeStep(
  name: string,
  tokens: BoardToken[],
  strokes: BoardStroke[],
): StrategyStep {
  return {
    id: createId('p'),
    name,
    agents: tokens.filter((token) => token.kind === 'agent').map(cloneToken),
    abilities: tokens
      .filter((token) => token.kind === 'ability')
      .map(cloneToken),
    markers: tokens.filter((token) => token.kind === 'marker').map(cloneToken),
    drawings: strokes.map(cloneStroke),
  }
}

export function cloneStep(
  step: StrategyStep,
  name: string,
  tag?: string,
): StrategyStep {
  return {
    id: createId('p'),
    name,
    tag,
    agents: step.agents.map(cloneToken),
    abilities: step.abilities.map(cloneToken),
    markers: step.markers.map(cloneToken),
    drawings: step.drawings.map(cloneStroke),
  }
}

export function createEmptyContent(): BoardContent {
  return {
    steps: [emptyStep()],
    activeStepIndex: 0,
    rotated: false,
    mode: 'strict',
  }
}

function normalizeMode(value: unknown): BoardMode {
  return value === 'free' ? 'free' : 'strict'
}

function clampIndex(value: number, length: number) {
  if (length <= 0) return 0
  return Math.min(length - 1, Math.max(0, Math.trunc(value) || 0))
}

function normalizeStep(value: unknown): StrategyStep {
  const record =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const name =
    typeof record.name === 'string' && record.name.trim()
      ? record.name
      : DEFAULT_STEP_NAME
  const tag = typeof record.tag === 'string' ? record.tag : undefined
  const id = typeof record.id === 'string' ? record.id : createId('p')

  if (Array.isArray(record.tokens)) {
    const tokens = record.tokens as BoardToken[]
    return {
      id,
      name,
      tag,
      agents: tokens.filter((token) => token.kind === 'agent'),
      abilities: tokens.filter((token) => token.kind === 'ability'),
      markers: tokens.filter((token) => token.kind === 'marker'),
      drawings: Array.isArray(record.drawings)
        ? (record.drawings as BoardStroke[])
        : Array.isArray(record.strokes)
          ? (record.strokes as BoardStroke[])
          : [],
    }
  }

  return {
    id,
    name,
    tag,
    agents: Array.isArray(record.agents) ? (record.agents as BoardToken[]) : [],
    abilities: Array.isArray(record.abilities)
      ? (record.abilities as BoardToken[])
      : [],
    markers: Array.isArray(record.markers)
      ? (record.markers as BoardToken[])
      : [],
    drawings: Array.isArray(record.drawings)
      ? (record.drawings as BoardStroke[])
      : [],
  }
}

export function normalizeContent(value: unknown): BoardContent {
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (Array.isArray(record.steps)) {
      const steps = (record.steps as unknown[]).map(normalizeStep)
      if (steps.length > 0) {
        const activeStepIndex = clampIndex(
          typeof record.activeStepIndex === 'number'
            ? record.activeStepIndex
            : 0,
          steps.length,
        )
        return {
          steps,
          activeStepIndex,
          rotated: record.rotated === true,
          mode: normalizeMode(record.mode),
        }
      }
    }
    if (Array.isArray(record.tokens) && Array.isArray(record.strokes)) {
      return {
        steps: [
          makeStep(
            DEFAULT_STEP_NAME,
            record.tokens as BoardToken[],
            record.strokes as BoardStroke[],
          ),
        ],
        activeStepIndex: 0,
        rotated: record.rotated === true,
        mode: normalizeMode(record.mode),
      }
    }
  }
  return createEmptyContent()
}

export function activeStep(content: BoardContent): StrategyStep {
  return content.steps[
    clampIndex(content.activeStepIndex, content.steps.length)
  ]
}
