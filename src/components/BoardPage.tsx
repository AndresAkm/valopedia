import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Agent, Role } from '../types/valorant'
import type { BoardTool, Vec2 } from '../types/board'
import { agents } from '../content/agents'
import { getAgentImage } from '../content/agentImages'
import { maps } from '../content/maps'
import { getCenitalImage } from '../content/cenitalImages'
import { getMapImage } from '../content/mapImages'
import {
  MARKER_PRESETS,
  isRepeatableMarker,
  type MarkerPreset,
} from '../content/markers'
import {
  DRAW_COLORS,
  MAX_AGENTS_PER_AGENT,
  MAX_AGENTS_PER_SIDE,
  MAX_AGENTS_TOTAL,
  MAX_SPIKES,
  ROLE_HEX,
  STROKE_WIDTHS,
} from '../content/boardAssets'
import { abilityUuidFor, getAbilityShapeConfig } from '../content/abilityShapes'
import { createId } from '../lib/id'
import {
  defaultAgentSide,
  hasStrictContentViolations,
  resolveStrictAgentSide,
} from '../lib/agentPlacement'
import { prefetchIcon } from '../lib/iconCache'
import type { AgentAbility } from '../lib/valorantApi'
import { useBoardHistory } from '../hooks/useBoardHistory'
import { useBoardSync } from '../hooks/useBoardSync'
import { loadBoard, saveBoard } from '../lib/boardStorage'
import {
  buildBoardJson,
  buildStepJson,
  exportFilename,
  parseBoardJson,
  renderBoardPng,
  renderSequenceVideo,
  type VideoSettings,
} from '../lib/exportBoard'
import BoardCanvas, { type PlaceTarget } from './board/BoardCanvas'
import MarkerGlyph from './board/MarkerGlyph'
import RoomControl from './board/RoomControl'
import SequencePanel from './board/SequencePanel'
import SkipLink from './SkipLink'

function EraserGlyph() {
  return (
    <svg
      className="board__toolicon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7 21-4.3-4.3a2 2 0 0 1 0-2.8l9.6-9.6a2 2 0 0 1 2.8 0l5.6 5.6a2 2 0 0 1 0 2.8L13 21" />
      <path d="M22 21H7" />
      <path d="m5 11 9 9" />
    </svg>
  )
}

const TOOLS: { id: BoardTool; label: string; glyph: string }[] = [
  { id: 'select', label: 'Mover', glyph: '✥' },
  { id: 'pencil', label: 'Lápiz', glyph: '✎' },
  { id: 'arrow', label: 'Flecha', glyph: '➤' },
  { id: 'line', label: 'Línea', glyph: '／' },
  { id: 'eraser', label: 'Goma', glyph: '' },
]

const AGENT_ROLES: Role[] = [
  'Duelista',
  'Controlador',
  'Iniciador',
  'Centinela',
]

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA'
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function BoardPage() {
  const available = useMemo(
    () => maps.filter((map) => getCenitalImage(map.name)),
    [],
  )
  const availableMapNames = useMemo(
    () => available.map((map) => map.name),
    [available],
  )
  const [selectedMap, setSelectedMap] = useState(available[0]?.name ?? '')
  const selectedMapRef = useRef(selectedMap)
  const skipMapLoadRef = useRef<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [agentRole, setAgentRole] = useState<Role | 'Todos'>('Todos')
  const [tool, setTool] = useState<BoardTool>('select')
  const [color, setColor] = useState<string>(DRAW_COLORS[0])
  const [width, setWidth] = useState<number>(STROKE_WIDTHS[1])
  const [fullscreen, setFullscreen] = useState(false)
  const [mapPickerOpen, setMapPickerOpen] = useState(false)
  const mapWrapRef = useRef<HTMLDivElement | null>(null)
  const [hydratedMap, setHydratedMap] = useState<string | null>(null)
  const [exportingPng, setExportingPng] = useState(false)
  const [recording, setRecording] = useState(false)
  const [recordProgress, setRecordProgress] = useState<string | null>(null)
  const [videoSettings, setVideoSettings] = useState<VideoSettings>({
    fps: 30,
    maxDim: 1280,
    bitrate: 5_000_000,
  })
  const cancelRecordRef = useRef(false)
  const saveFailedRef = useRef(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [placing, setPlacing] = useState<PlaceTarget | null>(null)
  const [playing, setPlaying] = useState(false)
  const [modeDialog, setModeDialog] = useState<
    'to-free' | 'to-strict-blocked' | 'confirm-clear-for-strict' | null
  >(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    content,
    tokens,
    strokes,
    steps,
    activeStepIndex,
    rotated,
    mode,
    isGesturing,
    canUndo,
    canRedo,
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
    load,
    applyRemote,
  } = useBoardHistory()

  useEffect(() => {
    selectedMapRef.current = selectedMap
  }, [selectedMap])

  const handleApplyRemoteState = useCallback(
    (
      nextMapId: string | null,
      nextContent: typeof content,
      options: { isSnapshot: boolean; fromHost: boolean },
    ) => {
      if (nextMapId && nextMapId !== selectedMapRef.current) {
        skipMapLoadRef.current = nextMapId
        setSelectedMap(nextMapId)
        setHydratedMap(nextMapId)
      }
      if (options.isSnapshot) {
        load(nextContent)
      } else {
        applyRemote(nextContent)
      }
      setSelectedId(null)
    },
    [applyRemote, load],
  )

  const sync = useBoardSync({
    mapId: selectedMap,
    availableMaps: availableMapNames,
    content,
    isGesturing,
    recording,
    onApplyRemoteState: handleApplyRemoteState,
    onFollowHostStep: setActiveStep,
    onNotice: setNotice,
  })

  const current =
    available.find((map) => map.name === selectedMap) ?? available[0]
  const imageUrl = current ? getCenitalImage(current.name) : undefined

  useEffect(() => {
    function onChange() {
      setFullscreen(document.fullscreenElement === pageRef.current)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    return () => {
      cancelRecordRef.current = true
    }
  }, [])

  useEffect(() => {
    if (skipMapLoadRef.current === selectedMap) {
      skipMapLoadRef.current = null
      setHydratedMap(selectedMap)
      setSelectedId(null)
      return
    }
    load(loadBoard(selectedMap))
    setHydratedMap(selectedMap)
    setSelectedId(null)
  }, [selectedMap, load])

  useEffect(() => {
    if (hydratedMap !== selectedMap) return
    if (sync.status !== 'idle' && !sync.isHost) return
    const timer = window.setTimeout(() => {
      const saved = saveBoard(selectedMap, {
        steps,
        activeStepIndex,
        rotated,
        mode,
      })
      if (!saved && !saveFailedRef.current) {
        saveFailedRef.current = true
        setNotice(
          'No se pudo guardar. Revisa el espacio de almacenamiento del navegador.',
        )
      } else if (saved) {
        saveFailedRef.current = false
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [
    steps,
    activeStepIndex,
    rotated,
    mode,
    selectedMap,
    hydratedMap,
    sync.status,
    sync.isHost,
  ])

  useEffect(() => {
    if (selectedId && !tokens.some((token) => token.id === selectedId)) {
      setSelectedId(null)
    }
  }, [tokens, selectedId])

  useEffect(() => {
    if (!mapPickerOpen) return
    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (!mapWrapRef.current?.contains(event.target)) setMapPickerOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [mapPickerOpen])

  useEffect(() => {
    if (
      placing?.kind === 'ability' &&
      !tokens.some((token) => token.id === placing.agentId)
    ) {
      setPlacing(null)
    }
  }, [tokens, placing])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 2800)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (steps.length >= 2) return
    setPlaying(false)
  }, [steps.length])

  useEffect(() => {
    if (!playing || steps.length < 2) return
    const timer = window.setTimeout(() => {
      setActiveStep((activeStepIndex + 1) % steps.length)
    }, 1300)
    return () => window.clearTimeout(timer)
  }, [playing, activeStepIndex, steps.length, setActiveStep])

  const agentCounts: Record<string, number> = {}
  let agentTotal = 0
  let attackers = 0
  let defenders = 0
  let spikeCount = 0
  for (const token of tokens) {
    if (token.kind === 'agent') {
      agentTotal += 1
      agentCounts[token.label] = (agentCounts[token.label] ?? 0) + 1
      if ((token.side ?? 'ataque') === 'defensa') defenders += 1
      else attackers += 1
    } else if (token.kind === 'marker' && token.markerType === 'spike') {
      spikeCount += 1
    }
  }
  const strict = mode !== 'free'

  const visibleAgents =
    agentRole === 'Todos'
      ? agents
      : agents.filter((agent) => agent.role === agentRole)

  function deleteSelected() {
    if (!selectedId) return
    const token = tokens.find((item) => item.id === selectedId)
    if (token?.kind === 'agent') removeAgent(selectedId)
    else removeToken(selectedId)
    setSelectedId(null)
  }

  function applySide(targetRotated: boolean) {
    if (rotated !== targetRotated) invert()
  }

  function pickAbility(agentId: string, ability: AgentAbility) {
    setPlacing((prev) =>
      prev?.kind === 'ability' &&
      prev.agentId === agentId &&
      prev.ability.slot === ability.slot
        ? null
        : { kind: 'ability', agentId, ability },
    )
    setTool('select')
  }

  function pickAgent(agent: Agent) {
    const count = agentCounts[agent.name] ?? 0
    if (strict) {
      if (count >= MAX_AGENTS_PER_AGENT) {
        setNotice(
          `${agent.name} ya alcanzó el máximo de ${MAX_AGENTS_PER_AGENT} por tablero`,
        )
        return
      }
      if (agentTotal >= MAX_AGENTS_TOTAL) {
        setNotice(`Máximo ${MAX_AGENTS_TOTAL} agentes por tablero`)
        return
      }
      const side = resolveStrictAgentSide(
        tokens,
        agent.name,
        rotated,
        attackers,
        defenders,
        MAX_AGENTS_PER_SIDE,
      )
      if (!side) {
        setNotice('No hay cupo disponible en ningún lado para este agente')
        return
      }
    }
    setPlacing((prev) =>
      prev?.kind === 'agent' && prev.agent.name === agent.name
        ? null
        : { kind: 'agent', agent },
    )
    setSelectedId(null)
    setTool('select')
  }

  function pickMarker(preset: MarkerPreset) {
    if (strict && preset.type === 'spike' && spikeCount >= MAX_SPIKES) {
      setNotice(`Solo puedes colocar ${MAX_SPIKES} Spike por tablero`)
      return
    }
    setPlacing((prev) =>
      prev?.kind === 'marker' && prev.preset.type === preset.type
        ? null
        : { kind: 'marker', preset },
    )
    setSelectedId(null)
    setTool('select')
  }

  function place(target: PlaceTarget, pos: Vec2) {
    if (target.kind === 'ability') {
      const agent = tokens.find((token) => token.id === target.agentId)
      const agentName = agent?.label ?? ''
      const ability = target.ability
      const config = getAbilityShapeConfig(
        agentName,
        ability.slot,
        ability.name,
      )
      const icon = ability.icon ?? undefined
      if (icon) prefetchIcon(icon)
      addToken({
        id: createId('a'),
        kind: 'ability',
        label: ability.name,
        image: icon,
        displayIcon: icon,
        agentId: target.agentId,
        agentInstanceId: target.agentId,
        slot: ability.slot,
        abilitySlot: ability.slot,
        abilityUuid: abilityUuidFor(agentName, ability.slot),
        abilityShape: config.shape,
        scaleMultiplier: 1,
        pos,
        xPercent: pos.x,
        yPercent: pos.y,
        rotation: 0,
        rotationDeg: 0,
        color: agent?.color ?? config.color ?? '#ede7db',
      })
      setPlacing(null)
      setSelectedId(null)
      return
    }

    if (target.kind === 'marker') {
      const preset = target.preset
      if (strict && preset.type === 'spike' && spikeCount >= MAX_SPIKES) {
        setNotice(`Solo puedes colocar ${MAX_SPIKES} Spike por tablero`)
        setPlacing(null)
        return
      }
      addToken({
        id: createId('m'),
        kind: 'marker',
        label: preset.label,
        markerType: preset.type,
        pos,
        xPercent: pos.x,
        yPercent: pos.y,
        rotation: 0,
        color: preset.color,
      })
      setSelectedId(null)
      const keepPlacing =
        isRepeatableMarker(preset.type) &&
        placing?.kind === 'marker' &&
        placing.preset.type === preset.type
      if (!keepPlacing) setPlacing(null)
      return
    }

    const agent = target.agent
    const count = agentCounts[agent.name] ?? 0
    if (strict) {
      if (count >= MAX_AGENTS_PER_AGENT || agentTotal >= MAX_AGENTS_TOTAL) {
        setNotice(
          count >= MAX_AGENTS_PER_AGENT
            ? `${agent.name} ya alcanzó el máximo de ${MAX_AGENTS_PER_AGENT} por tablero`
            : `Máximo ${MAX_AGENTS_TOTAL} agentes por tablero`,
        )
        setPlacing(null)
        return
      }
    }
    const side = strict
      ? resolveStrictAgentSide(
          tokens,
          agent.name,
          rotated,
          attackers,
          defenders,
          MAX_AGENTS_PER_SIDE,
        )
      : defaultAgentSide(rotated)
    if (!side) {
      setNotice('No hay cupo disponible en ningún lado para este agente')
      setPlacing(null)
      return
    }
    addToken({
      id: createId('t'),
      kind: 'agent',
      label: agent.name,
      image: getAgentImage(agent.name),
      role: agent.role,
      side,
      pos,
      xPercent: pos.x,
      yPercent: pos.y,
      rotation: 0,
      color: ROLE_HEX[agent.role],
    })
    setPlacing(null)
    setSelectedId(null)
  }

  function cancelPlace() {
    setPlacing(null)
  }

  function hasBoardContent() {
    return content.steps.some(
      (step) =>
        step.agents.length > 0 ||
        step.abilities.length > 0 ||
        step.markers.length > 0 ||
        step.drawings.length > 0,
    )
  }

  function requestModeChange(next: 'strict' | 'free') {
    if (next === mode) return
    if (next === 'free') {
      if (hasBoardContent()) {
        setModeDialog('to-free')
        return
      }
      setMode('free')
      return
    }
    // next strict
    if (
      hasStrictContentViolations(
        content,
        MAX_AGENTS_PER_AGENT,
        MAX_AGENTS_PER_SIDE,
        MAX_AGENTS_TOTAL,
        MAX_SPIKES,
      )
    ) {
      setModeDialog('to-strict-blocked')
      return
    }
    setMode('strict')
  }

  function deleteToken(id: string) {
    removeToken(id)
    if (selectedId === id) setSelectedId(null)
  }

  function changeSide(id: string, side: 'ataque' | 'defensa') {
    const token = tokens.find((item) => item.id === id)
    if (!token || token.kind !== 'agent') return
    if (token.side === side) return
    if (strict) {
      const nextAttackers = side === 'ataque' ? attackers + 1 : attackers - 1
      const nextDefenders = side === 'defensa' ? defenders + 1 : defenders - 1
      if (side === 'ataque' && attackers >= MAX_AGENTS_PER_SIDE) {
        setNotice(`Máximo ${MAX_AGENTS_PER_SIDE} atacantes por tablero`)
        return
      }
      if (side === 'defensa' && defenders >= MAX_AGENTS_PER_SIDE) {
        setNotice(`Máximo ${MAX_AGENTS_PER_SIDE} defensores por tablero`)
        return
      }
      // prevent same-name same-side duplicates
      const duplicate = tokens.some(
        (item) =>
          item.id !== id &&
          item.kind === 'agent' &&
          item.label === token.label &&
          (item.side ?? 'ataque') === side,
      )
      if (duplicate) {
        setNotice(`${token.label} ya tiene un agente en ${side}`)
        return
      }
      if (nextAttackers < 0 || nextDefenders < 0) return
    }
    commitToken(id, { side })
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (isTyping(event.target)) return
      const mod = event.ctrlKey || event.metaKey

      if (mod && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (mod && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
        return
      }
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId) {
        event.preventDefault()
        deleteSelected()
        return
      }
      if (event.key === 'Escape') {
        setSelectedId(null)
        setPlacing(null)
        setMapPickerOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, undo, redo, removeToken, removeAgent, tokens])

  function clearBoard() {
    clear()
    setSelectedId(null)
    setPlacing(null)
  }

  function changeMap(name: string) {
    setMapPickerOpen(false)
    if (name === selectedMap) return
    if (sync.status === 'idle' || sync.isHost) {
      saveBoard(selectedMap, { steps, activeStepIndex, rotated, mode })
    }
    setSelectedMap(name)
    setPlacing(null)
  }

  async function toggleFullscreen() {
    const page = pageRef.current
    if (!page) return
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await page.requestFullscreen()
      }
    } catch {
      /* ignore */
    }
  }

  if (!current || !imageUrl) return null

  const activeMap = current
  const activeImage = imageUrl
  const activeMapArt = getMapImage(activeMap.name) ?? activeImage
  const empty = tokens.length === 0 && strokes.length === 0
  const drawing = tool !== 'select'
  const selectedToken = selectedId
    ? (tokens.find((token) => token.id === selectedId) ?? null)
    : null
  const colorTarget = tool === 'select' ? selectedToken : null
  const activeColor = colorTarget?.color ?? color

  async function exportPng() {
    if (exportingPng) return
    setExportingPng(true)
    try {
      const blob = await renderBoardPng({
        imageUrl: activeImage,
        mapName: activeMap.name,
        content: { steps, activeStepIndex, rotated, mode },
      })
      download(blob, exportFilename(activeMap.name, 'png'))
    } catch {
      /* export failed silently */
    } finally {
      setExportingPng(false)
    }
  }

  function exportJson() {
    const blob = new Blob(
      [buildStepJson(activeMap.name, tokens, strokes, rotated)],
      { type: 'application/json' },
    )
    download(blob, exportFilename(activeMap.name, 'json'))
  }

  function exportSequenceJson() {
    const blob = new Blob(
      [
        buildBoardJson(activeMap.name, {
          steps,
          activeStepIndex,
          rotated,
          mode,
        }),
      ],
      { type: 'application/json' },
    )
    download(blob, exportFilename(activeMap.name, 'secuencia.json'))
  }

  async function exportVideo() {
    if (recording) return
    cancelRecordRef.current = false
    setRecording(true)
    setRecordProgress('Preparando…')
    try {
      const result = await renderSequenceVideo({
        imageUrl: activeImage,
        mapName: activeMap.name,
        content: { steps, activeStepIndex, rotated, mode },
        fps: videoSettings.fps,
        maxDim: videoSettings.maxDim,
        bitrate: videoSettings.bitrate,
        onProgress: (info) => {
          setRecordProgress(
            info.phase === 'preparing'
              ? 'Preparando…'
              : `Grabando paso ${info.stepIndex + 1}/${info.stepCount}…`,
          )
        },
        shouldCancel: () => cancelRecordRef.current,
      })
      if (result) {
        download(result.blob, exportFilename(activeMap.name, result.extension))
      }
    } catch {
      setNotice('No se pudo exportar el video')
    } finally {
      setRecording(false)
      setRecordProgress(null)
    }
  }

  function cancelRecording() {
    cancelRecordRef.current = true
  }

  function importJson() {
    fileInputRef.current?.click()
  }

  async function onImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const parsed = parseBoardJson(await file.text())
    if (!parsed) {
      setNotice('JSON no válido')
      return
    }
    load(parsed.content)
    setSelectedId(null)
    setNotice(
      parsed.mapName && parsed.mapName !== activeMap.name
        ? `Importado en ${activeMap.name} (desde ${parsed.mapName})`
        : 'Estrategia importada',
    )
  }

  return (
    <div className="boardpage" ref={pageRef}>
      <SkipLink targetId="board-main">Saltar al tablero</SkipLink>
      <header className="boardpage__bar">
        <a className="boardpage__back" href="#top">
          ‹ Volver
        </a>
        <div className="boardpage__meta">
          <span className="boardpage__badge">Tablero táctico · Beta</span>
          <div className="boardpage__mapwrap" ref={mapWrapRef}>
            <button
              type="button"
              className="boardpage__mapbtn"
              onClick={() => setMapPickerOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={mapPickerOpen}
              aria-label="Elegir mapa"
            >
              <span
                className="boardpage__mapbtn-thumb"
                style={{ backgroundImage: `url("${activeMapArt}")` }}
              />
              <span className="boardpage__mapbtn-name">{activeMap.name}</span>
              <span className="boardpage__mapbtn-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            {mapPickerOpen && (
              <div
                className="boardpage__mappicker"
                role="listbox"
                aria-label="Mapas disponibles"
              >
                {available.map((map) => {
                  const thumb =
                    getMapImage(map.name) ?? getCenitalImage(map.name)
                  return (
                    <button
                      key={map.name}
                      type="button"
                      role="option"
                      aria-selected={map.name === selectedMap}
                      className={
                        map.name === selectedMap
                          ? 'boardpage__mapcard is-active'
                          : 'boardpage__mapcard'
                      }
                      style={{
                        backgroundImage: thumb ? `url("${thumb}")` : undefined,
                      }}
                      onClick={() => changeMap(map.name)}
                    >
                      <span>{map.name}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        <div className="boardpage__actions">
          <RoomControl
            configured={sync.configured}
            clientId={sync.clientId}
            roomCode={sync.roomCode}
            shareUrl={sync.shareUrl}
            status={sync.status}
            errorMessage={sync.errorMessage}
            profile={sync.profile}
            members={sync.members}
            isHost={sync.isHost}
            followHost={sync.followHost}
            disabled={recording}
            onToggleFollowHost={sync.setFollowHost}
            onCreateRoom={sync.createRoom}
            onJoinRoom={sync.joinRoom}
            onLeaveRoom={sync.leaveRoom}
            onUpdateProfile={sync.updateProfile}
            onNotice={setNotice}
          />
          <button
            type="button"
            className="boardpage__btn boardpage__btn--icon"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Deshacer"
            title="Deshacer (Ctrl+Z)"
          >
            ↶
          </button>
          <button
            type="button"
            className="boardpage__btn boardpage__btn--icon"
            onClick={redo}
            disabled={!canRedo}
            aria-label="Rehacer"
            title="Rehacer (Ctrl+Shift+Z)"
          >
            ↷
          </button>
          <div
            className="boardpage__sides"
            role="group"
            aria-label="Lado del mapa"
          >
            <button
              type="button"
              className={
                rotated ? 'boardpage__side' : 'boardpage__side is-active'
              }
              onClick={() => applySide(false)}
              disabled={recording}
              aria-pressed={!rotated}
              title="Ver el mapa desde el lado atacante"
            >
              Atacando
            </button>
            <button
              type="button"
              className={
                rotated ? 'boardpage__side is-active' : 'boardpage__side'
              }
              onClick={() => applySide(true)}
              disabled={recording}
              aria-pressed={rotated}
              title="Ver el mapa desde el lado defensor"
            >
              Defendiendo
            </button>
          </div>
          <div
            className="boardpage__sides"
            role="group"
            aria-label="Modo de reglas"
          >
            <button
              type="button"
              className={
                strict ? 'boardpage__side is-active' : 'boardpage__side'
              }
              onClick={() => requestModeChange('strict')}
              disabled={recording}
              aria-pressed={strict}
              title="Modo estricto: aplica las reglas de Valorant (5 por lado, 2 por agente, 1 spike)"
            >
              Estricto
            </button>
            <button
              type="button"
              className={
                strict ? 'boardpage__side' : 'boardpage__side is-active'
              }
              onClick={() => requestModeChange('free')}
              disabled={recording}
              aria-pressed={!strict}
              title="Modo libre: sin límites de agentes ni marcadores"
            >
              Libre
            </button>
          </div>
          <button
            type="button"
            className="boardpage__btn boardpage__btn--danger"
            onClick={deleteSelected}
            disabled={!selectedId}
          >
            Eliminar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={onImportFile}
          />
          <button
            type="button"
            className="boardpage__btn"
            onClick={importJson}
            disabled={recording}
            title="Importar estrategia desde JSON"
          >
            Importar
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={exportPng}
            disabled={empty || exportingPng}
            title="Exportar imagen PNG del paso actual"
          >
            {exportingPng ? 'Exportando…' : 'PNG'}
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={exportJson}
            disabled={empty}
            title="Exportar datos JSON del paso actual"
          >
            JSON
          </button>
          {recording && (
            <>
              <span className="boardpage__recording" role="status">
                {recordProgress}
              </span>
              <button
                type="button"
                className="boardpage__btn boardpage__btn--danger"
                onClick={cancelRecording}
              >
                Cancelar
              </button>
            </>
          )}
          <button
            type="button"
            className="boardpage__btn"
            onClick={clearBoard}
            disabled={empty || recording}
          >
            Limpiar
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={toggleFullscreen}
            aria-pressed={fullscreen}
          >
            {fullscreen ? 'Salir' : 'Pantalla completa'}
          </button>
        </div>
      </header>

      <div
        className="boardpage__tools"
        role="toolbar"
        aria-label="Herramientas de dibujo"
      >
        <div className="board__toolgroup">
          {TOOLS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                tool === item.id ? 'board__toolbtn is-active' : 'board__toolbtn'
              }
              onClick={() => {
                setTool(item.id)
                if (item.id !== 'select') setPlacing(null)
              }}
              aria-pressed={tool === item.id}
              title={item.label}
            >
              {item.id === 'eraser' ? (
                <EraserGlyph />
              ) : (
                <span aria-hidden="true">{item.glyph}</span>
              )}
              <span className="board__toolbtn-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div
          className={
            drawing || colorTarget
              ? 'board__toolgroup'
              : 'board__toolgroup is-disabled'
          }
        >
          <span className="board__toollabel">
            {colorTarget ? 'Color elemento' : 'Color'}
          </span>
          {DRAW_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              className={
                activeColor === hex ? 'board__color is-active' : 'board__color'
              }
              style={{ '--swatch': hex } as React.CSSProperties}
              onClick={() => {
                setColor(hex)
                if (colorTarget) commitToken(colorTarget.id, { color: hex })
              }}
              disabled={!drawing && !colorTarget}
              aria-label={`Color ${hex}`}
              aria-pressed={activeColor === hex}
              title={
                colorTarget
                  ? 'Cambiar color del elemento seleccionado'
                  : 'Color de dibujo'
              }
            />
          ))}
        </div>

        <div
          className={
            drawing ? 'board__toolgroup' : 'board__toolgroup is-disabled'
          }
        >
          <span className="board__toollabel">Grosor</span>
          {STROKE_WIDTHS.map((value, index) => (
            <button
              key={value}
              type="button"
              className={
                width === value ? 'board__width is-active' : 'board__width'
              }
              onClick={() => setWidth(value)}
              disabled={!drawing}
              aria-label={`Grosor ${index + 1}`}
              aria-pressed={width === value}
            >
              <span style={{ height: `${3 + index * 3}px` }} />
            </button>
          ))}
        </div>

        {notice && (
          <span className="boardpage__notice" role="status">
            {notice}
          </span>
        )}
      </div>

      <div
        className="boardpage__main"
        id="board-main"
        data-route-focus
        tabIndex={-1}
      >
        <aside
          className="board__palette board__palette--left"
          aria-label="Agregar agentes"
        >
          <div className="board__palettegroup">
            <h2 className="board__palettetitle">
              <span>Agentes</span>
              <span className="board__palettemeta">
                {agentTotal}/{MAX_AGENTS_TOTAL}
              </span>
            </h2>
            <div
              className="board__rolefilters"
              role="group"
              aria-label="Filtrar agentes por rol"
            >
              <button
                type="button"
                className={
                  agentRole === 'Todos'
                    ? 'board__rolefilter is-active'
                    : 'board__rolefilter'
                }
                onClick={() => setAgentRole('Todos')}
                aria-pressed={agentRole === 'Todos'}
              >
                Todos
              </button>
              {AGENT_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  className={
                    agentRole === role
                      ? 'board__rolefilter is-active'
                      : 'board__rolefilter'
                  }
                  onClick={() => setAgentRole(role)}
                  aria-pressed={agentRole === role}
                  style={{ '--role-color': ROLE_HEX[role] } as CSSProperties}
                >
                  {role}
                </button>
              ))}
            </div>
            <div className="board__agents">
              {visibleAgents.map((agent) => {
                const image = getAgentImage(agent.name)
                const count = agentCounts[agent.name] ?? 0
                const resolvedSide = strict
                  ? resolveStrictAgentSide(
                      tokens,
                      agent.name,
                      rotated,
                      attackers,
                      defenders,
                      MAX_AGENTS_PER_SIDE,
                    )
                  : defaultAgentSide(rotated)
                const maxed =
                  strict &&
                  (count >= MAX_AGENTS_PER_AGENT ||
                    agentTotal >= MAX_AGENTS_TOTAL ||
                    !resolvedSide)
                const active =
                  placing?.kind === 'agent' && placing.agent.name === agent.name
                return (
                  <button
                    key={agent.name}
                    type="button"
                    className={
                      active ? 'board__agentbtn is-active' : 'board__agentbtn'
                    }
                    onClick={() => pickAgent(agent)}
                    disabled={maxed}
                    title={
                      maxed
                        ? count >= MAX_AGENTS_PER_AGENT
                          ? `${agent.name}: máximo ${MAX_AGENTS_PER_AGENT} por tablero`
                          : agentTotal >= MAX_AGENTS_TOTAL
                            ? `Máximo ${MAX_AGENTS_TOTAL} agentes por tablero`
                            : 'No hay cupo disponible en ningún lado'
                        : strict
                          ? `Arrastra o coloca a ${agent.name} (${count}/${MAX_AGENTS_PER_AGENT})`
                          : `Arrastra o coloca a ${agent.name}`
                    }
                    style={{ borderColor: ROLE_HEX[agent.role] }}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(
                        'application/x-agent',
                        JSON.stringify(agent),
                      )
                      event.dataTransfer.effectAllowed = 'copy'
                    }}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        draggable={false}
                      />
                    ) : (
                      <span aria-hidden="true">{agent.name.slice(0, 2)}</span>
                    )}
                    <span className="board__agentname">{agent.name}</span>
                    {count > 0 && (
                      <span className="board__agentcount">
                        {count}/{MAX_AGENTS_PER_AGENT}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <BoardCanvas
          imageUrl={imageUrl}
          mapName={current.name}
          tokens={tokens}
          strokes={strokes}
          rotated={rotated}
          selectedId={selectedId}
          tool={tool}
          strokeColor={color}
          strokeWidth={width}
          placing={placing}
          onMoveToken={moveToken}
          onUpdateToken={updateToken}
          onSelectToken={setSelectedId}
          onBeginGesture={beginGesture}
          onEndGesture={endGesture}
          onAddStroke={addStroke}
          onEraseStroke={removeStroke}
          onPickAbility={pickAbility}
          onPlace={place}
          onCancelPlace={cancelPlace}
          onDeleteToken={deleteToken}
          onChangeSide={changeSide}
          onChangeShape={(id, shape) =>
            commitToken(id, { abilityShape: shape })
          }
          activeStepIndex={activeStepIndex}
          playing={playing}
          locked={recording}
          subscribeCursors={sync.subscribeCursors}
          getCursors={sync.getCursors}
          subscribePreviews={sync.subscribePreviews}
          getPreviews={sync.getPreviews}
          onCursorMove={sync.emitCursor}
          onDragPreview={sync.emitDragPreview}
          onDragPreviewEnd={sync.emitDragPreviewEnd}
        />

        <aside
          className="board__palette board__palette--right"
          aria-label="Secuencia y marcadores"
        >
          <SequencePanel
            steps={steps}
            activeStepIndex={activeStepIndex}
            playing={playing}
            disabled={recording}
            onTogglePlay={() => setPlaying((value) => !value)}
            onSelectStep={setActiveStep}
            onAddStep={addStep}
            onRenameStep={renameStep}
            onSetStepTag={setStepTag}
            onDuplicateStep={duplicateStep}
            onRemoveStep={removeStep}
            onExportSequence={exportSequenceJson}
            onExportVideo={exportVideo}
            exportingVideo={recording}
            videoSettings={videoSettings}
            onChangeVideoSettings={setVideoSettings}
          />

          <div className="board__palettegroup">
            <h2 className="board__palettetitle">Marcadores</h2>
            <div className="board__markers">
              {MARKER_PRESETS.map((preset) => {
                const maxed =
                  strict && preset.type === 'spike' && spikeCount >= MAX_SPIKES
                const active =
                  placing?.kind === 'marker' &&
                  placing.preset.type === preset.type
                return (
                  <button
                    key={preset.type}
                    type="button"
                    className={
                      active ? 'board__markerbtn is-active' : 'board__markerbtn'
                    }
                    onClick={() => pickMarker(preset)}
                    disabled={maxed}
                    title={
                      maxed
                        ? `Solo ${MAX_SPIKES} Spike por tablero`
                        : `${preset.description} · Arrastra o coloca`
                    }
                    style={{ borderColor: preset.color }}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(
                        'application/x-marker',
                        JSON.stringify(preset),
                      )
                      event.dataTransfer.effectAllowed = 'copy'
                    }}
                  >
                    <MarkerGlyph
                      type={preset.type}
                      color={preset.color}
                      size={30}
                    />
                    <span className="board__markername">{preset.label}</span>
                    {preset.type === 'spike' && (
                      <span className="board__markercount">
                        {spikeCount}/{MAX_SPIKES}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </aside>
      </div>

      {modeDialog && (
        <div
          className="boardpage__modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mode-dialog-title"
        >
          <button
            type="button"
            className="boardpage__modalbackdrop"
            aria-label="Cerrar"
            onClick={() => setModeDialog(null)}
          />
          <div className="boardpage__modaldialog">
            <h2 id="mode-dialog-title" className="boardpage__modaltitle">
              {modeDialog === 'to-free'
                ? 'Cambiar a modo libre'
                : 'No se puede volver a estricto'}
            </h2>
            <p className="boardpage__modaltext">
              {modeDialog === 'to-free'
                ? 'Si ingresas a modo libre, al volver a modo estricto se perderá la configuración actual si no se cumplen las reglas.'
                : modeDialog === 'to-strict-blocked'
                  ? 'La alineación actual no cumple las reglas del modo estricto. Ajusta el tablero antes de volver a estricto o límpialo para empezar de cero.'
                  : 'Se eliminará lo colocado en el tablero y se activará el modo estricto. Esta acción no se puede deshacer desde aquí.'}
            </p>
            <div className="boardpage__modalactions">
              {modeDialog === 'to-free' ? (
                <>
                  <button
                    type="button"
                    className="boardpage__btn"
                    onClick={() => setModeDialog(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="boardpage__btn boardpage__btn--danger"
                    onClick={() => {
                      setMode('free')
                      setModeDialog(null)
                    }}
                  >
                    Pasar a libre
                  </button>
                </>
              ) : modeDialog === 'to-strict-blocked' ? (
                <>
                  <button
                    type="button"
                    className="boardpage__btn"
                    onClick={() => setModeDialog(null)}
                  >
                    Entendido
                  </button>
                  <button
                    type="button"
                    className="boardpage__btn boardpage__btn--danger"
                    onClick={() => setModeDialog('confirm-clear-for-strict')}
                  >
                    Limpiar tablero
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="boardpage__btn"
                    onClick={() => setModeDialog('to-strict-blocked')}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="boardpage__btn boardpage__btn--danger"
                    onClick={() => {
                      clear()
                      setSelectedId(null)
                      setPlacing(null)
                      setMode('strict')
                      setModeDialog(null)
                    }}
                  >
                    Confirmar limpieza
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
