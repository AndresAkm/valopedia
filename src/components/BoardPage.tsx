import { useEffect, useMemo, useRef, useState } from 'react'
import type { Agent } from '../types/valorant'
import type { BoardTool, Vec2 } from '../types/board'
import { agents } from '../content/agents'
import { getAgentImage } from '../content/agentImages'
import { maps } from '../content/maps'
import { getCenitalImage } from '../content/cenitalImages'
import { MARKER_PRESETS, type MarkerPreset } from '../content/markers'
import {
  DRAW_COLORS,
  ROLE_HEX,
  STROKE_WIDTHS,
} from '../content/boardAssets'
import { createId } from '../lib/id'
import type { AgentAbility } from '../lib/valorantApi'
import { useBoardHistory } from '../hooks/useBoardHistory'
import { loadBoard, saveBoard } from '../lib/boardStorage'
import {
  buildBoardJson,
  exportFilename,
  parseBoardJson,
  renderBoardPng,
} from '../lib/exportBoard'
import BoardCanvas, { type PlaceTarget } from './board/BoardCanvas'
import MarkerGlyph from './board/MarkerGlyph'

const TOOLS: { id: BoardTool; label: string; glyph: string }[] = [
  { id: 'select', label: 'Mover', glyph: '✥' },
  { id: 'pencil', label: 'Lápiz', glyph: '✎' },
  { id: 'arrow', label: 'Flecha', glyph: '➤' },
  { id: 'line', label: 'Línea', glyph: '／' },
  { id: 'eraser', label: 'Goma', glyph: '⌫' },
]

function jitteredCenter(): Vec2 {
  return {
    x: 0.5 + (Math.random() - 0.5) * 0.08,
    y: 0.5 + (Math.random() - 0.5) * 0.08,
  }
}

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
  const [selectedMap, setSelectedMap] = useState(available[0]?.name ?? '')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tool, setTool] = useState<BoardTool>('select')
  const [color, setColor] = useState<string>(DRAW_COLORS[0])
  const [width, setWidth] = useState<number>(STROKE_WIDTHS[1])
  const [fullscreen, setFullscreen] = useState(false)
  const [hydratedMap, setHydratedMap] = useState<string | null>(null)
  const [exportingPng, setExportingPng] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [placing, setPlacing] = useState<PlaceTarget | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    tokens,
    strokes,
    canUndo,
    canRedo,
    addToken,
    removeToken,
    removeAgent,
    moveToken,
    addStroke,
    removeStroke,
    clear,
    undo,
    redo,
    beginGesture,
    endGesture,
    load,
  } = useBoardHistory()

  const current = available.find((map) => map.name === selectedMap) ?? available[0]
  const imageUrl = current ? getCenitalImage(current.name) : undefined

  useEffect(() => {
    function onChange() {
      setFullscreen(document.fullscreenElement === pageRef.current)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    load(loadBoard(selectedMap))
    setHydratedMap(selectedMap)
    setSelectedId(null)
  }, [selectedMap, load])

  useEffect(() => {
    if (hydratedMap !== selectedMap) return
    const timer = window.setTimeout(() => {
      saveBoard(selectedMap, { tokens, strokes })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [tokens, strokes, selectedMap, hydratedMap])

  useEffect(() => {
    if (selectedId && !tokens.some((token) => token.id === selectedId)) {
      setSelectedId(null)
    }
  }, [tokens, selectedId])

  useEffect(() => {
    if (placing && !tokens.some((token) => token.id === placing.agentId)) {
      setPlacing(null)
    }
  }, [tokens, placing])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 2800)
    return () => window.clearTimeout(timer)
  }, [notice])

  function deleteSelected() {
    if (!selectedId) return
    const token = tokens.find((item) => item.id === selectedId)
    if (token?.kind === 'agent') removeAgent(selectedId)
    else removeToken(selectedId)
    setSelectedId(null)
  }

  function pickAbility(agentId: string, ability: AgentAbility) {
    setPlacing((prev) =>
      prev && prev.agentId === agentId && prev.ability.slot === ability.slot
        ? null
        : { agentId, ability },
    )
    setTool('select')
  }

  function placeAbility(agentId: string, ability: AgentAbility, pos: Vec2) {
    const agent = tokens.find((token) => token.id === agentId)
    const id = createId('a')
    addToken({
      id,
      kind: 'ability',
      label: ability.name,
      image: ability.icon ?? undefined,
      agentId,
      slot: ability.slot,
      pos,
      rotation: 0,
      color: agent?.color ?? '#ede7db',
    })
  }

  function cancelPlace() {
    setPlacing(null)
  }

  function deleteToken(id: string) {
    removeToken(id)
    if (selectedId === id) setSelectedId(null)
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
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, undo, redo, removeToken, removeAgent, tokens])

  function addAgent(agent: Agent) {
    const id = createId('t')
    addToken({
      id,
      kind: 'agent',
      label: agent.name,
      image: getAgentImage(agent.name),
      role: agent.role,
      pos: jitteredCenter(),
      rotation: 0,
      color: ROLE_HEX[agent.role],
    })
    setSelectedId(id)
    setTool('select')
  }

  function addMarker(preset: MarkerPreset) {
    const id = createId('m')
    addToken({
      id,
      kind: 'marker',
      label: preset.label,
      markerType: preset.type,
      pos: jitteredCenter(),
      rotation: 0,
      color: preset.color,
    })
    setSelectedId(id)
    setTool('select')
  }

  function clearBoard() {
    clear()
    setSelectedId(null)
  }

  function changeMap(name: string) {
    if (name === selectedMap) return
    saveBoard(selectedMap, { tokens, strokes })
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
  const empty = tokens.length === 0 && strokes.length === 0
  const drawing = tool !== 'select'

  async function exportPng() {
    if (exportingPng) return
    setExportingPng(true)
    try {
      const blob = await renderBoardPng({
        imageUrl: activeImage,
        content: { tokens, strokes },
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
      [buildBoardJson(activeMap.name, { tokens, strokes })],
      { type: 'application/json' },
    )
    download(blob, exportFilename(activeMap.name, 'json'))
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
      <header className="boardpage__bar">
        <a className="boardpage__back" href="#top">
          ‹ Volver
        </a>
        <div className="boardpage__meta">
          <span className="boardpage__badge">Tablero táctico · Beta</span>
          <select
            className="boardpage__mapselect"
            value={selectedMap}
            onChange={(event) => changeMap(event.target.value)}
            aria-label="Elegir mapa"
          >
            {available.map((map) => (
              <option key={map.name} value={map.name}>
                {map.name}
              </option>
            ))}
          </select>
        </div>
        <div className="boardpage__actions">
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
            title="Importar estrategia desde JSON"
          >
            Importar
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={exportPng}
            disabled={empty || exportingPng}
            title="Exportar imagen PNG"
          >
            {exportingPng ? 'Exportando…' : 'PNG'}
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={exportJson}
            disabled={empty}
            title="Exportar datos JSON"
          >
            JSON
          </button>
          <button
            type="button"
            className="boardpage__btn"
            onClick={clearBoard}
            disabled={empty}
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

      <div className="boardpage__tools" role="toolbar" aria-label="Herramientas de dibujo">
        <div className="board__toolgroup">
          {TOOLS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                tool === item.id
                  ? 'board__toolbtn is-active'
                  : 'board__toolbtn'
              }
              onClick={() => setTool(item.id)}
              aria-pressed={tool === item.id}
              title={item.label}
            >
              <span aria-hidden="true">{item.glyph}</span>
              <span className="board__toolbtn-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div
          className={
            drawing ? 'board__toolgroup' : 'board__toolgroup is-disabled'
          }
        >
          <span className="board__toollabel">Color</span>
          {DRAW_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              className={
                color === hex ? 'board__color is-active' : 'board__color'
              }
              style={{ '--swatch': hex } as React.CSSProperties}
              onClick={() => setColor(hex)}
              disabled={!drawing}
              aria-label={`Color ${hex}`}
              aria-pressed={color === hex}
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

      <div className="boardpage__main">
        <aside className="board__palette" aria-label="Agregar tokens">
          <div className="board__palettegroup">
            <h2 className="board__palettetitle">Agentes</h2>
            <div className="board__agents">
              {agents.map((agent) => {
                const image = getAgentImage(agent.name)
                return (
                  <button
                    key={agent.name}
                    type="button"
                    className="board__agentbtn"
                    onClick={() => addAgent(agent)}
                    title={`Agregar ${agent.name}`}
                    style={{ borderColor: ROLE_HEX[agent.role] }}
                  >
                    {image ? (
                      <img src={image} alt="" loading="lazy" />
                    ) : (
                      <span aria-hidden="true">{agent.name.slice(0, 2)}</span>
                    )}
                    <span className="board__agentname">{agent.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="board__palettegroup">
            <h2 className="board__palettetitle">Marcadores</h2>
            <div className="board__markers">
              {MARKER_PRESETS.map((preset) => (
                <button
                  key={preset.type}
                  type="button"
                  className="board__markerbtn"
                  onClick={() => addMarker(preset)}
                  title={preset.description}
                  style={{ borderColor: preset.color }}
                >
                  <MarkerGlyph type={preset.type} color={preset.color} size={22} />
                  <span className="board__markername">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

        </aside>

        <BoardCanvas
          imageUrl={imageUrl}
          mapName={current.name}
          tokens={tokens}
          strokes={strokes}
          selectedId={selectedId}
          tool={tool}
          strokeColor={color}
          strokeWidth={width}
          placing={placing}
          onMoveToken={moveToken}
          onSelectToken={setSelectedId}
          onBeginGesture={beginGesture}
          onEndGesture={endGesture}
          onAddStroke={addStroke}
          onEraseStroke={removeStroke}
          onPickAbility={pickAbility}
          onPlaceAbility={placeAbility}
          onCancelPlace={cancelPlace}
          onDeleteToken={deleteToken}
        />
      </div>
    </div>
  )
}
