import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildRoomShareUrl,
  generateRoomCode,
  parseRoomCode,
  readRoomFromLocation,
  resolveMembersWithRoles,
  roundAngle,
  roundCoord,
  throttle,
} from './roomSync'
import { isValidSupabaseConfig } from './supabase'

describe('supabase config', () => {
  it('valida URL y anon key sin lanzar errores cuando faltan variables', () => {
    expect(isValidSupabaseConfig('', '')).toBe(false)
    expect(isValidSupabaseConfig('not-a-url', 'key')).toBe(false)
    expect(isValidSupabaseConfig('https://demo.supabase.co', '')).toBe(false)
    expect(isValidSupabaseConfig('https://demo.supabase.co', 'anon-key')).toBe(
      true,
    )
  })
})

describe('roomSync', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('generateRoomCode genera códigos de 6 caracteres alfanuméricos', () => {
    const code = generateRoomCode()
    expect(code).toMatch(/^[A-Z0-9]{6}$/)
  })

  it('parseRoomCode acepta códigos directos y URLs con ?room=', () => {
    expect(parseRoomCode('abc123')).toBe('ABC123')
    expect(parseRoomCode('  xy-98_z ')).toBe('XY-98_Z')
    expect(parseRoomCode('https://valopedia.app/?room=ab12cd#/tablero')).toBe(
      'AB12CD',
    )
    expect(parseRoomCode('https://valopedia.app/#/tablero?room=qw98er')).toBe(
      'QW98ER',
    )
    expect(parseRoomCode('?room=zxcvbn')).toBe('ZXCVBN')
    expect(parseRoomCode('a')).toBeNull()
    expect(parseRoomCode('')).toBeNull()
  })

  it('readRoomFromLocation extrae ?room= desde search o hash', () => {
    expect(readRoomFromLocation('?room=abc123', '#/tablero')).toBe('ABC123')
    expect(readRoomFromLocation('', '#/tablero?room=xyz789')).toBe('XYZ789')
    expect(readRoomFromLocation('', '#/tablero')).toBeNull()
  })

  it('buildRoomShareUrl genera el enlace con ?room=<CODIGO>#/tablero', () => {
    expect(buildRoomShareUrl('https://valopedia.app/', '/', 'ABC123')).toBe(
      'https://valopedia.app/?room=ABC123#/tablero',
    )
  })

  it('resolveMembersWithRoles asigna host al creador o al primer miembro', () => {
    const members = resolveMembersWithRoles({
      u2: [
        {
          id: 'u2',
          name: 'Invitado',
          color: '#4c9aff',
          activeStepIndex: 1,
          joinedAt: 100,
          isCreator: false,
        },
      ],
      u1: [
        {
          id: 'u1',
          name: 'Creador',
          color: '#ff4655',
          activeStepIndex: 0,
          joinedAt: 200,
          isCreator: true,
        },
      ],
    })
    expect(members.map((m) => [m.id, m.role])).toEqual([
      ['u1', 'host'],
      ['u2', 'member'],
    ])

    const afterHostLeft = resolveMembersWithRoles({
      u2: [
        {
          id: 'u2',
          name: 'Invitado',
          color: '#4c9aff',
          activeStepIndex: 1,
          joinedAt: 100,
          isCreator: false,
        },
      ],
      u3: [
        {
          id: 'u3',
          name: 'Otro',
          color: '#4cd97b',
          activeStepIndex: 0,
          joinedAt: 300,
          isCreator: false,
        },
      ],
    })
    expect(afterHostLeft.map((m) => [m.id, m.role])).toEqual([
      ['u2', 'host'],
      ['u3', 'member'],
    ])
  })

  it('roundCoord y roundAngle compactan precisión numérica para Broadcast', () => {
    expect(roundCoord(0.12345678)).toBe(0.1235)
    expect(roundAngle(45.678)).toBe(45.7)
  })

  it('throttle limita frecuencia a 50ms y cancel limpia envíos pendientes', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 50)

    vi.setSystemTime(1000)
    throttled(1)
    throttled(2)
    throttled(3)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenLastCalledWith(1)

    vi.advanceTimersByTime(50)
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith(3)

    vi.advanceTimersByTime(50)
    throttled(4)
    throttled(5)
    throttled.cancel()
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(3)
    expect(fn).toHaveBeenLastCalledWith(4)
  })
})
