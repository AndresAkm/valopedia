import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { BoardContent, Vec2 } from '../types/board'
import type {
  BoardStateBroadcastPayload,
  CursorBroadcastPayload,
  DragPreviewBroadcastPayload,
  RemoteCursor,
  RemoteDragPreview,
  RequestStateBroadcastPayload,
  RoomConnectionStatus,
  RoomMember,
  RoomPresencePayload,
  RoomProfile,
  RoomStateBroadcastPayload,
} from '../types/room'
import { createId } from '../lib/id'
import { sanitizeContent } from '../lib/boardSchema'
import { normalizeContent } from '../lib/boardSequence'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'
import {
  buildRoomShareUrl,
  generateRoomCode,
  loadRoomProfile,
  parseRoomCode,
  readRoomFromLocation,
  resolveMembersWithRoles,
  roundAngle,
  roundCoord,
  saveRoomProfile,
  throttle,
  type ThrottledFn,
} from '../lib/roomSync'

const THROTTLE_MS = 33
const CURSOR_TTL_MS = 8000
const PREVIEW_TTL_MS = 3000
const DRAG_END_GRACE_MS = 120

type PendingRemoteState = {
  mapId: string | null
  content: BoardContent
  isSnapshot: boolean
  fromHost: boolean
}

export type DragPreviewInput = Omit<
  RemoteDragPreview,
  'senderId' | 'stepIndex' | 'updatedAt'
> & {
  cx?: number
  cy?: number
}

export type EphemeralSubscribe = (listener: () => void) => () => void

type UseBoardSyncOptions = {
  mapId: string
  availableMaps: string[]
  content: BoardContent
  isGesturing: boolean
  recording: boolean
  onApplyRemoteState: (
    nextMapId: string | null,
    nextContent: BoardContent,
    options: { isSnapshot: boolean; fromHost: boolean },
  ) => void
  onFollowHostStep: (stepIndex: number) => void
  onNotice?: (message: string) => void
}

function serializeSyncState(
  mapId: string,
  content: BoardContent,
  includeActiveStep: boolean,
): string {
  return JSON.stringify({
    mapId,
    steps: content.steps,
    rotated: content.rotated,
    mode: content.mode ?? 'strict',
    activeStepIndex: includeActiveStep ? content.activeStepIndex : -1,
  })
}

function updateLocationRoomParam(code: string | null) {
  if (typeof window === 'undefined') return
  try {
    const url = new URL(window.location.href)
    if (code) {
      url.searchParams.set('room', code)
    } else {
      url.searchParams.delete('room')
      const qIndex = url.hash.indexOf('?')
      if (qIndex >= 0) {
        const baseHash = url.hash.slice(0, qIndex)
        const hashParams = new URLSearchParams(url.hash.slice(qIndex))
        hashParams.delete('room')
        const rest = hashParams.toString()
        url.hash = rest ? `${baseHash}?${rest}` : baseHash
      }
    }
    window.history.replaceState(null, '', url.toString())
  } catch {
    /* ignore history failures */
  }
}

function isValidContentPayload(value: unknown): value is BoardContent {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return Array.isArray(v.steps)
}

export function useBoardSync({
  mapId,
  availableMaps,
  content,
  isGesturing,
  recording,
  onApplyRemoteState,
  onFollowHostStep,
  onNotice,
}: UseBoardSyncOptions) {
  const [clientId] = useState(() => createId('m'))

  const [profile, setProfile] = useState<RoomProfile>(() => loadRoomProfile())
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [isCreator, setIsCreator] = useState(false)
  const [status, setStatus] = useState<RoomConnectionStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [members, setMembers] = useState<RoomMember[]>([])
  const [followHost, setFollowHost] = useState(true)

  const cursorsMapRef = useRef<Record<string, RemoteCursor>>({})
  const cursorListenersRef = useRef<Set<() => void>>(new Set())
  const previewsMapRef = useRef<Record<string, RemoteDragPreview>>({})
  const previewListenersRef = useRef<Set<() => void>>(new Set())

  const channelRef = useRef<RealtimeChannel | null>(null)
  const isCreatorRef = useRef(false)
  const joinedAtRef = useRef(0)
  const awaitingInitialStateRef = useRef(false)
  const remoteApplyingRef = useRef(false)
  const lastSyncedRef = useRef('')
  const pendingRemoteRef = useRef<PendingRemoteState | null>(null)
  const lastHostStepRef = useRef<number | null>(null)
  const prevFollowHostRef = useRef(followHost)
  const sentSnapshotToRef = useRef<Map<string, number>>(new Map())
  const lastCursorSentRef = useRef<{
    x: number
    y: number
    step: number
  } | null>(null)
  const dragEndTimersRef = useRef<Map<string, number>>(new Map())

  const profileRef = useRef(profile)
  const mapIdRef = useRef(mapId)
  const availableMapsRef = useRef(availableMaps)
  const contentRef = useRef(content)
  const isGesturingRef = useRef(isGesturing)
  const recordingRef = useRef(recording)
  const statusRef = useRef(status)
  const followHostRef = useRef(followHost)
  const onApplyRemoteStateRef = useRef(onApplyRemoteState)
  const onFollowHostStepRef = useRef(onFollowHostStep)
  const onNoticeRef = useRef(onNotice)

  const hostMember = useMemo(
    () => members.find((member) => member.role === 'host') ?? null,
    [members],
  )
  const isHost = useMemo(() => {
    if (!roomCode) return false
    if (!hostMember) return isCreator
    return hostMember.id === clientId
  }, [clientId, hostMember, isCreator, roomCode])

  const hostIdRef = useRef<string | null>(null)
  const isHostRef = useRef(isHost)

  useEffect(() => {
    profileRef.current = profile
    mapIdRef.current = mapId
    availableMapsRef.current = availableMaps
    contentRef.current = content
    isGesturingRef.current = isGesturing
    recordingRef.current = recording
    statusRef.current = status
    followHostRef.current = followHost
    onApplyRemoteStateRef.current = onApplyRemoteState
    onFollowHostStepRef.current = onFollowHostStep
    onNoticeRef.current = onNotice
    hostIdRef.current = hostMember?.id ?? null
    isHostRef.current = isHost
  }, [
    availableMaps,
    content,
    followHost,
    hostMember,
    isGesturing,
    isHost,
    mapId,
    onApplyRemoteState,
    onFollowHostStep,
    onNotice,
    profile,
    recording,
    status,
  ])

  const commitCursorsMap = useCallback((next: Record<string, RemoteCursor>) => {
    cursorsMapRef.current = next
    for (const listener of cursorListenersRef.current) {
      listener()
    }
  }, [])

  const commitPreviewsMap = useCallback(
    (next: Record<string, RemoteDragPreview>) => {
      previewsMapRef.current = next
      for (const listener of previewListenersRef.current) {
        listener()
      }
    },
    [],
  )

  const subscribeCursors = useCallback<EphemeralSubscribe>((listener) => {
    cursorListenersRef.current.add(listener)
    return () => {
      cursorListenersRef.current.delete(listener)
    }
  }, [])

  const getCursors = useCallback(() => cursorsMapRef.current, [])

  const subscribePreviews = useCallback<EphemeralSubscribe>((listener) => {
    previewListenersRef.current.add(listener)
    return () => {
      previewListenersRef.current.delete(listener)
    }
  }, [])

  const getPreviews = useCallback(() => previewsMapRef.current, [])

  const clearDragEndTimers = useCallback(() => {
    for (const timer of dragEndTimersRef.current.values()) {
      window.clearTimeout(timer)
    }
    dragEndTimersRef.current.clear()
  }, [])

  const throttledCursorRef = useRef<ThrottledFn<[Vec2]> | null>(null)
  const throttledDragPreviewRef = useRef<ThrottledFn<
    [DragPreviewInput]
  > | null>(null)

  useEffect(() => {
    const cursorSender = throttle((pos: Vec2) => {
      const channel = channelRef.current
      if (
        !channel ||
        statusRef.current !== 'connected' ||
        recordingRef.current
      ) {
        return
      }
      const x = roundCoord(pos.x)
      const y = roundCoord(pos.y)
      const step = contentRef.current.activeStepIndex
      const prev = lastCursorSentRef.current
      if (prev && prev.x === x && prev.y === y && prev.step === step) return
      lastCursorSentRef.current = { x, y, step }

      const payload: CursorBroadcastPayload = {
        senderId: clientId,
        name: profileRef.current.name,
        color: profileRef.current.color,
        x,
        y,
        stepIndex: step,
      }
      void channel.send({
        type: 'broadcast',
        event: 'cursor',
        payload,
      })
    }, THROTTLE_MS)

    const previewSender = throttle((preview: DragPreviewInput) => {
      const channel = channelRef.current
      if (
        !channel ||
        statusRef.current !== 'connected' ||
        recordingRef.current
      ) {
        return
      }
      const payload: DragPreviewBroadcastPayload = {
        senderId: clientId,
        tokenId: preview.tokenId,
        stepIndex: contentRef.current.activeStepIndex,
        x: preview.x !== undefined ? roundCoord(preview.x) : undefined,
        y: preview.y !== undefined ? roundCoord(preview.y) : undefined,
        rotationDeg:
          preview.rotationDeg !== undefined
            ? roundAngle(preview.rotationDeg)
            : undefined,
        scaleMultiplier:
          preview.scaleMultiplier !== undefined
            ? roundCoord(preview.scaleMultiplier)
            : undefined,
        widthMultiplier:
          preview.widthMultiplier !== undefined
            ? roundCoord(preview.widthMultiplier)
            : undefined,
        cx: preview.cx !== undefined ? roundCoord(preview.cx) : undefined,
        cy: preview.cy !== undefined ? roundCoord(preview.cy) : undefined,
        name: profileRef.current.name,
        color: profileRef.current.color,
      }
      void channel.send({
        type: 'broadcast',
        event: 'drag_preview',
        payload,
      })
    }, THROTTLE_MS)

    throttledCursorRef.current = cursorSender
    throttledDragPreviewRef.current = previewSender

    return () => {
      cursorSender.cancel()
      previewSender.cancel()
      throttledCursorRef.current = null
      throttledDragPreviewRef.current = null
    }
  }, [clientId])

  const cleanupChannel = useCallback(() => {
    throttledCursorRef.current?.cancel()
    throttledDragPreviewRef.current?.cancel()
    clearDragEndTimers()
    pendingRemoteRef.current = null
    lastCursorSentRef.current = null
    sentSnapshotToRef.current.clear()

    const channel = channelRef.current
    channelRef.current = null
    if (channel) {
      const supabase = getSupabaseClient()
      void channel.untrack().catch(() => {})
      if (supabase) {
        void supabase.removeChannel(channel)
      }
    }
  }, [clearDragEndTimers])

  const sendRoomSnapshot = useCallback(
    (targetId?: string) => {
      const channel = channelRef.current
      if (
        !channel ||
        statusRef.current !== 'connected' ||
        recordingRef.current
      ) {
        return
      }
      if (targetId) {
        const now = Date.now()
        const last = sentSnapshotToRef.current.get(targetId) ?? 0
        if (now - last < 600) return
        sentSnapshotToRef.current.set(targetId, now)
      }
      const payload: RoomStateBroadcastPayload = {
        senderId: clientId,
        targetId,
        mapId: mapIdRef.current,
        content: contentRef.current,
        sentAt: Date.now(),
      }
      void channel.send({
        type: 'broadcast',
        event: 'room_state',
        payload,
      })
    },
    [clientId],
  )

  const applyOrQueueRemoteState = useCallback(
    (
      rawMapId: string | undefined,
      rawContent: unknown,
      options: { isSnapshot: boolean; fromHost: boolean },
    ) => {
      if (!isValidContentPayload(rawContent)) return
      const sanitized = sanitizeContent(normalizeContent(rawContent))
      const validMap =
        rawMapId && availableMapsRef.current.includes(rawMapId)
          ? rawMapId
          : null

      if (recordingRef.current || isGesturingRef.current) {
        pendingRemoteRef.current = {
          mapId: validMap,
          content: sanitized,
          isSnapshot: options.isSnapshot,
          fromHost: options.fromHost,
        }
        return
      }

      const shouldFollowStep =
        options.isSnapshot || (options.fromHost && followHostRef.current)
      const resolvedStep = shouldFollowStep
        ? sanitized.activeStepIndex
        : Math.min(
            sanitized.steps.length - 1,
            Math.max(0, contentRef.current.activeStepIndex),
          )
      const finalContent: BoardContent =
        resolvedStep === sanitized.activeStepIndex
          ? sanitized
          : { ...sanitized, activeStepIndex: resolvedStep }

      remoteApplyingRef.current = true
      if (options.isSnapshot) {
        awaitingInitialStateRef.current = false
        commitPreviewsMap({})
      }
      onApplyRemoteStateRef.current(validMap, finalContent, options)
    },
    [commitPreviewsMap],
  )

  const connectToRoom = useCallback(
    (code: string, asCreator: boolean, overrideProfile?: RoomProfile) => {
      const supabase = getSupabaseClient()
      if (!supabase) {
        setStatus('error')
        setErrorMessage('Supabase no está configurado')
        onNoticeRef.current?.(
          'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para usar salas en vivo',
        )
        return
      }

      cleanupChannel()

      const nextProfile = overrideProfile
        ? {
            name: overrideProfile.name.trim().slice(0, 24) || 'Agente',
            color: overrideProfile.color,
          }
        : profileRef.current
      if (overrideProfile) {
        setProfile(nextProfile)
        saveRoomProfile(nextProfile)
      }

      isCreatorRef.current = asCreator
      setIsCreator(asCreator)
      joinedAtRef.current = Date.now()
      awaitingInitialStateRef.current = !asCreator
      lastHostStepRef.current = null
      lastSyncedRef.current = serializeSyncState(
        mapIdRef.current,
        contentRef.current,
        asCreator,
      )

      setRoomCode(code)
      setStatus('connecting')
      setErrorMessage(null)
      setMembers([])
      commitCursorsMap({})
      commitPreviewsMap({})
      updateLocationRoomParam(code)

      const channel = supabase.channel(`valopedia:board:${code}`, {
        config: {
          broadcast: { self: false },
          presence: { key: clientId },
        },
      })
      channelRef.current = channel

      const buildPresencePayload = (): RoomPresencePayload => ({
        id: clientId,
        name: nextProfile.name,
        color: nextProfile.color,
        activeStepIndex: contentRef.current.activeStepIndex,
        joinedAt: joinedAtRef.current,
        isCreator: isCreatorRef.current,
      })

      channel
        .on('presence', { event: 'sync' }, () => {
          if (channelRef.current !== channel) return
          const state = channel.presenceState() as Record<string, unknown[]>
          const nextMembers = resolveMembersWithRoles(state)
          setMembers(nextMembers)

          const activeIds = new Set(nextMembers.map((m) => m.id))
          const prevCursors = cursorsMapRef.current
          let cursorsChanged = false
          const nextCursors: Record<string, RemoteCursor> = {}
          for (const [id, cursor] of Object.entries(prevCursors)) {
            if (activeIds.has(id)) {
              nextCursors[id] = cursor
            } else {
              cursorsChanged = true
            }
          }
          if (cursorsChanged) commitCursorsMap(nextCursors)

          const prevPreviews = previewsMapRef.current
          let previewsChanged = false
          const nextPreviews: Record<string, RemoteDragPreview> = {}
          for (const [tokenId, preview] of Object.entries(prevPreviews)) {
            if (activeIds.has(preview.senderId)) {
              nextPreviews[tokenId] = preview
            } else {
              previewsChanged = true
            }
          }
          if (previewsChanged) commitPreviewsMap(nextPreviews)

          if (
            awaitingInitialStateRef.current &&
            nextMembers.length <= 1 &&
            nextMembers.some((m) => m.id === clientId)
          ) {
            awaitingInitialStateRef.current = false
          }
        })
        .on('presence', { event: 'join' }, ({ newPresences }) => {
          if (channelRef.current !== channel) return
          if (!isHostRef.current || recordingRef.current) return
          for (const raw of newPresences) {
            const entry = raw as Partial<RoomPresencePayload>
            if (entry.id && entry.id !== clientId) {
              sendRoomSnapshot(entry.id)
            }
          }
        })
        .on('presence', { event: 'leave' }, ({ leftPresences }) => {
          if (channelRef.current !== channel) return
          const leftIds = new Set(
            leftPresences
              .map((raw) => (raw as Partial<RoomPresencePayload>).id)
              .filter((id): id is string => typeof id === 'string'),
          )
          if (leftIds.size === 0) return

          const prevCursors = cursorsMapRef.current
          let cursorsChanged = false
          const nextCursors: Record<string, RemoteCursor> = {}
          for (const [id, cursor] of Object.entries(prevCursors)) {
            if (!leftIds.has(id)) {
              nextCursors[id] = cursor
            } else {
              cursorsChanged = true
            }
          }
          if (cursorsChanged) commitCursorsMap(nextCursors)

          const prevPreviews = previewsMapRef.current
          let previewsChanged = false
          const nextPreviews: Record<string, RemoteDragPreview> = {}
          for (const [tokenId, preview] of Object.entries(prevPreviews)) {
            if (!leftIds.has(preview.senderId)) {
              nextPreviews[tokenId] = preview
            } else {
              previewsChanged = true
            }
          }
          if (previewsChanged) commitPreviewsMap(nextPreviews)
        })
        .on(
          'broadcast',
          { event: 'cursor' },
          ({ payload }: { payload: CursorBroadcastPayload }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            if (recordingRef.current) return
            if (
              typeof payload.x !== 'number' ||
              typeof payload.y !== 'number'
            ) {
              return
            }
            commitCursorsMap({
              ...cursorsMapRef.current,
              [payload.senderId]: {
                id: payload.senderId,
                name: payload.name || 'Miembro',
                color: payload.color || '#4c9aff',
                x: payload.x,
                y: payload.y,
                stepIndex:
                  typeof payload.stepIndex === 'number' ? payload.stepIndex : 0,
                updatedAt: Date.now(),
              },
            })
          },
        )
        .on(
          'broadcast',
          { event: 'drag_preview' },
          ({ payload }: { payload: DragPreviewBroadcastPayload }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            if (recordingRef.current || isGesturingRef.current) return
            if (!payload.tokenId) return
            const now = Date.now()
            const stepIndex =
              typeof payload.stepIndex === 'number' ? payload.stepIndex : 0

            commitPreviewsMap({
              ...previewsMapRef.current,
              [payload.tokenId]: {
                tokenId: payload.tokenId,
                senderId: payload.senderId,
                stepIndex,
                x: payload.x,
                y: payload.y,
                rotationDeg: payload.rotationDeg,
                scaleMultiplier: payload.scaleMultiplier,
                widthMultiplier: payload.widthMultiplier,
                updatedAt: now,
              },
            })

            if (
              typeof payload.cx === 'number' &&
              typeof payload.cy === 'number'
            ) {
              const prevCursor = cursorsMapRef.current[payload.senderId]
              commitCursorsMap({
                ...cursorsMapRef.current,
                [payload.senderId]: {
                  id: payload.senderId,
                  name: payload.name || prevCursor?.name || 'Miembro',
                  color: payload.color || prevCursor?.color || '#4c9aff',
                  x: payload.cx,
                  y: payload.cy,
                  stepIndex,
                  updatedAt: now,
                },
              })
            }
          },
        )
        .on(
          'broadcast',
          { event: 'drag_preview_end' },
          ({ payload }: { payload: { senderId: string; tokenId: string } }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            if (!(payload.tokenId in previewsMapRef.current)) return
            const next = { ...previewsMapRef.current }
            delete next[payload.tokenId]
            commitPreviewsMap(next)
          },
        )
        .on(
          'broadcast',
          { event: 'request_state' },
          ({ payload }: { payload: RequestStateBroadcastPayload }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            if (!isHostRef.current || recordingRef.current) return
            sendRoomSnapshot(payload.senderId)
          },
        )
        .on(
          'broadcast',
          { event: 'room_state' },
          ({ payload }: { payload: RoomStateBroadcastPayload }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            if (payload.targetId && payload.targetId !== clientId) {
              return
            }
            applyOrQueueRemoteState(payload.mapId, payload.content, {
              isSnapshot: true,
              fromHost: true,
            })
          },
        )
        .on(
          'broadcast',
          { event: 'board_state' },
          ({ payload }: { payload: BoardStateBroadcastPayload }) => {
            if (channelRef.current !== channel) return
            if (!payload || payload.senderId === clientId) return
            const fromHost = payload.senderId === hostIdRef.current
            applyOrQueueRemoteState(payload.mapId, payload.content, {
              isSnapshot: false,
              fromHost,
            })
          },
        )
        .subscribe((subStatus) => {
          if (channelRef.current !== channel) return
          if (subStatus === 'SUBSCRIBED') {
            statusRef.current = 'connected'
            setStatus('connected')
            setErrorMessage(null)
            void channel.track(buildPresencePayload())
            if (!asCreator) {
              const reqPayload: RequestStateBroadcastPayload = {
                senderId: clientId,
              }
              void channel.send({
                type: 'broadcast',
                event: 'request_state',
                payload: reqPayload,
              })
            }
          } else if (
            subStatus === 'CHANNEL_ERROR' ||
            subStatus === 'TIMED_OUT'
          ) {
            statusRef.current = 'error'
            setStatus('error')
            setErrorMessage('Error de conexión con la sala')
          } else if (subStatus === 'CLOSED') {
            statusRef.current = 'idle'
            setStatus('idle')
          }
        })
    },
    [
      applyOrQueueRemoteState,
      cleanupChannel,
      clientId,
      commitCursorsMap,
      commitPreviewsMap,
      sendRoomSnapshot,
    ],
  )

  const createRoom = useCallback(
    (overrideProfile?: RoomProfile) => {
      const code = generateRoomCode()
      connectToRoom(code, true, overrideProfile)
      return code
    },
    [connectToRoom],
  )

  const joinRoom = useCallback(
    (codeOrUrl: string, overrideProfile?: RoomProfile) => {
      const code = parseRoomCode(codeOrUrl)
      if (!code) {
        onNoticeRef.current?.('Código o enlace de sala no válido')
        return null
      }
      connectToRoom(code, false, overrideProfile)
      return code
    },
    [connectToRoom],
  )

  const leaveRoom = useCallback(() => {
    cleanupChannel()
    isCreatorRef.current = false
    setIsCreator(false)
    awaitingInitialStateRef.current = false
    lastHostStepRef.current = null
    setRoomCode(null)
    setStatus('idle')
    setErrorMessage(null)
    setMembers([])
    commitCursorsMap({})
    commitPreviewsMap({})
    updateLocationRoomParam(null)
  }, [cleanupChannel, commitCursorsMap, commitPreviewsMap])

  const updateProfile = useCallback(
    (nextProfile: RoomProfile) => {
      const normalized: RoomProfile = {
        name: nextProfile.name.trim().slice(0, 24) || 'Agente',
        color: nextProfile.color,
      }
      setProfile(normalized)
      saveRoomProfile(normalized)
      const channel = channelRef.current
      if (channel && statusRef.current === 'connected') {
        void channel.track({
          id: clientId,
          name: normalized.name,
          color: normalized.color,
          activeStepIndex: contentRef.current.activeStepIndex,
          joinedAt: joinedAtRef.current,
          isCreator: isCreatorRef.current,
        } satisfies RoomPresencePayload)
      }
    },
    [clientId],
  )

  // Auto-join if URL contains ?room=<CODE> on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const initialCode = readRoomFromLocation(
      window.location.search,
      window.location.hash,
    )
    if (!initialCode) return
    if (!isSupabaseConfigured) {
      onNoticeRef.current?.(
        'Enlace de sala detectado, pero falta configurar Supabase',
      )
      return
    }
    connectToRoom(initialCode, false)
  }, [connectToRoom])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupChannel()
    }
  }, [cleanupChannel])

  // Periodic cleanup of stale remote cursors and drag previews
  useEffect(() => {
    if (status !== 'connected') return
    const interval = window.setInterval(() => {
      const now = Date.now()
      const prevCursors = cursorsMapRef.current
      let cursorsChanged = false
      const nextCursors: Record<string, RemoteCursor> = {}
      for (const [id, cursor] of Object.entries(prevCursors)) {
        if (now - cursor.updatedAt < CURSOR_TTL_MS) {
          nextCursors[id] = cursor
        } else {
          cursorsChanged = true
        }
      }
      if (cursorsChanged) commitCursorsMap(nextCursors)

      const prevPreviews = previewsMapRef.current
      let previewsChanged = false
      const nextPreviews: Record<string, RemoteDragPreview> = {}
      for (const [tokenId, preview] of Object.entries(prevPreviews)) {
        if (now - preview.updatedAt < PREVIEW_TTL_MS) {
          nextPreviews[tokenId] = preview
        } else {
          previewsChanged = true
        }
      }
      if (previewsChanged) commitPreviewsMap(nextPreviews)
    }, 2500)
    return () => window.clearInterval(interval)
  }, [commitCursorsMap, commitPreviewsMap, status])

  // Track activeStepIndex in Presence when connected
  useEffect(() => {
    const channel = channelRef.current
    if (!channel || status !== 'connected') return
    void channel.track({
      id: clientId,
      name: profileRef.current.name,
      color: profileRef.current.color,
      activeStepIndex: content.activeStepIndex,
      joinedAt: joinedAtRef.current,
      isCreator: isCreatorRef.current,
    } satisfies RoomPresencePayload)
  }, [clientId, content.activeStepIndex, status])

  // Follow host activeStepIndex when enabled
  useEffect(() => {
    const justEnabledFollow = followHost && !prevFollowHostRef.current
    prevFollowHostRef.current = followHost

    if (
      status !== 'connected' ||
      !followHost ||
      isHost ||
      !hostMember ||
      recording ||
      isGesturing
    ) {
      if (hostMember) lastHostStepRef.current = hostMember.activeStepIndex
      return
    }

    const hostStep = hostMember.activeStepIndex
    const stepChanged = lastHostStepRef.current !== hostStep
    lastHostStepRef.current = hostStep

    if (
      (stepChanged || justEnabledFollow) &&
      hostStep !== contentRef.current.activeStepIndex &&
      hostStep >= 0 &&
      hostStep < contentRef.current.steps.length
    ) {
      onFollowHostStepRef.current(hostStep)
    }
  }, [followHost, hostMember, isGesturing, isHost, recording, status])

  // Apply queued remote state once recording and local gesture finish
  useEffect(() => {
    if (recording || isGesturing || !pendingRemoteRef.current) return
    const pending = pendingRemoteRef.current
    pendingRemoteRef.current = null
    const shouldFollowStep =
      pending.isSnapshot || (pending.fromHost && followHostRef.current)
    const resolvedStep = shouldFollowStep
      ? pending.content.activeStepIndex
      : Math.min(
          pending.content.steps.length - 1,
          Math.max(0, contentRef.current.activeStepIndex),
        )
    const finalContent: BoardContent =
      resolvedStep === pending.content.activeStepIndex
        ? pending.content
        : { ...pending.content, activeStepIndex: resolvedStep }

    remoteApplyingRef.current = true
    if (pending.isSnapshot) {
      awaitingInitialStateRef.current = false
      commitPreviewsMap({})
    }
    onApplyRemoteStateRef.current(pending.mapId, finalContent, {
      isSnapshot: pending.isSnapshot,
      fromHost: pending.fromHost,
    })
  }, [commitPreviewsMap, isGesturing, recording])

  // Broadcast confirmed state changes (steps, activeStepIndex, rotated, mapId)
  useEffect(() => {
    if (remoteApplyingRef.current) {
      remoteApplyingRef.current = false
      lastSyncedRef.current = serializeSyncState(mapId, content, isHost)
      return
    }

    if (
      status !== 'connected' ||
      isGesturing ||
      recording ||
      awaitingInitialStateRef.current
    ) {
      return
    }

    const signature = serializeSyncState(mapId, content, isHost)
    if (signature === lastSyncedRef.current) return
    lastSyncedRef.current = signature
    clearDragEndTimers()

    const channel = channelRef.current
    if (!channel) return
    const payload: BoardStateBroadcastPayload = {
      senderId: clientId,
      mapId,
      content,
      sentAt: Date.now(),
    }
    void channel.send({
      type: 'broadcast',
      event: 'board_state',
      payload,
    })
  }, [
    clearDragEndTimers,
    clientId,
    content,
    isGesturing,
    isHost,
    mapId,
    recording,
    status,
  ])

  const emitCursor = useCallback((pos: Vec2 | null) => {
    if (!pos || statusRef.current !== 'connected' || recordingRef.current) {
      return
    }
    throttledCursorRef.current?.(pos)
  }, [])

  const emitDragPreview = useCallback((preview: DragPreviewInput) => {
    if (statusRef.current !== 'connected' || recordingRef.current) return
    const pendingTimer = dragEndTimersRef.current.get(preview.tokenId)
    if (pendingTimer !== undefined) {
      window.clearTimeout(pendingTimer)
      dragEndTimersRef.current.delete(preview.tokenId)
    }
    throttledDragPreviewRef.current?.(preview)
  }, [])

  const emitDragPreviewEnd = useCallback(
    (tokenId: string) => {
      throttledDragPreviewRef.current?.cancel()
      const existing = dragEndTimersRef.current.get(tokenId)
      if (existing !== undefined) window.clearTimeout(existing)

      const timer = window.setTimeout(() => {
        dragEndTimersRef.current.delete(tokenId)
        const channel = channelRef.current
        if (
          !channel ||
          statusRef.current !== 'connected' ||
          recordingRef.current
        ) {
          return
        }
        void channel.send({
          type: 'broadcast',
          event: 'drag_preview_end',
          payload: { senderId: clientId, tokenId },
        })
      }, DRAG_END_GRACE_MS)

      dragEndTimersRef.current.set(tokenId, timer)
    },
    [clientId],
  )

  const shareUrl = useMemo(() => {
    if (!roomCode || typeof window === 'undefined') return ''
    return buildRoomShareUrl(
      window.location.origin,
      window.location.pathname,
      roomCode,
    )
  }, [roomCode])

  return {
    configured: isSupabaseConfigured,
    clientId,
    roomCode,
    shareUrl,
    status,
    errorMessage,
    profile,
    members,
    isHost,
    followHost,
    setFollowHost,
    subscribeCursors,
    getCursors,
    subscribePreviews,
    getPreviews,
    createRoom,
    joinRoom,
    leaveRoom,
    updateProfile,
    emitCursor,
    emitDragPreview,
    emitDragPreviewEnd,
  }
}
