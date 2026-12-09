import { useState } from 'react'
import type { StrategyStep } from '../../types/board'
import type { VideoSettings } from '../../lib/exportBoard'

const TAG_SUGGESTIONS = [
  'Default',
  'Fake',
  'Ejecución',
  'Post-plant',
  'Retake',
  'Eco',
]

type Props = {
  steps: StrategyStep[]
  activeStepIndex: number
  playing: boolean
  disabled?: boolean
  onTogglePlay: () => void
  onSelectStep: (index: number) => void
  onAddStep: () => void
  onRenameStep: (id: string, name: string) => void
  onSetStepTag: (id: string, tag: string | undefined) => void
  onDuplicateStep: (id: string) => void
  onRemoveStep: (id: string) => void
  onExportSequence: () => void
  onExportVideo: () => void
  exportingVideo?: boolean
  videoSettings: VideoSettings
  onChangeVideoSettings: (next: VideoSettings) => void
}

export default function SequencePanel({
  steps,
  activeStepIndex,
  playing,
  disabled = false,
  onTogglePlay,
  onSelectStep,
  onAddStep,
  onRenameStep,
  onSetStepTag,
  onDuplicateStep,
  onRemoveStep,
  onExportSequence,
  onExportVideo,
  exportingVideo = false,
  videoSettings,
  onChangeVideoSettings,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const [tagId, setTagId] = useState<string | null>(null)
  const [draftTag, setDraftTag] = useState('')
  const [showVideoSettings, setShowVideoSettings] = useState(false)

  const sequenceEmpty = steps.every(
    (step) =>
      step.agents.length === 0 &&
      step.abilities.length === 0 &&
      step.markers.length === 0 &&
      step.drawings.length === 0,
  )

  function beginRename(step: StrategyStep) {
    setEditingId(step.id)
    setDraftName(step.name)
    setTagId(null)
  }

  function commitRename() {
    if (editingId) {
      const name = draftName.trim()
      if (name) onRenameStep(editingId, name)
    }
    setEditingId(null)
  }

  function toggleTag(step: StrategyStep) {
    setTagId((current) => (current === step.id ? null : step.id))
    setDraftTag(step.tag ?? '')
    setEditingId(null)
  }

  function commitTag() {
    if (tagId) {
      const tag = draftTag.trim()
      onSetStepTag(tagId, tag ? tag : undefined)
    }
    setTagId(null)
  }

  return (
    <div
      className="board__palettegroup board__seqpanel"
      data-disabled={disabled ? 'true' : undefined}
    >
      <h2 className="board__palettetitle">
        <span>Secuencia</span>
        <span className="board__palettemeta">
          {activeStepIndex + 1}/{steps.length}
        </span>
      </h2>

      <div className="board__seqcontrols">
        <button
          type="button"
          className="board__seqbtn"
          onClick={() => onSelectStep(activeStepIndex - 1)}
          disabled={activeStepIndex <= 0}
          title="Paso anterior"
          aria-label="Paso anterior"
        >
          ◀
        </button>
        <button
          type="button"
          className={
            playing
              ? 'board__seqbtn board__seqplay is-active'
              : 'board__seqbtn board__seqplay'
          }
          onClick={onTogglePlay}
          disabled={steps.length < 2}
          title={playing ? 'Pausar reproducción' : 'Reproducir pasos'}
          aria-label={playing ? 'Pausar' : 'Reproducir'}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          className="board__seqbtn"
          onClick={() => onSelectStep(activeStepIndex + 1)}
          disabled={activeStepIndex >= steps.length - 1}
          title="Siguiente paso"
          aria-label="Siguiente paso"
        >
          ▶
        </button>
        <button
          type="button"
          className="board__seqbtn board__seqadd"
          onClick={onAddStep}
          title="Nuevo paso"
          aria-label="Nuevo paso"
        >
          +
        </button>
      </div>

      <div className="board__seqexports">
        <button
          type="button"
          className="board__seqexport"
          onClick={onExportSequence}
          disabled={sequenceEmpty}
          title="Exportar la secuencia completa como JSON"
        >
          Exportar JSON
        </button>
        <button
          type="button"
          className="board__seqexport"
          onClick={onExportVideo}
          disabled={sequenceEmpty || exportingVideo}
          title="Exportar la secuencia completa como video"
        >
          {exportingVideo ? 'Grabando…' : 'Exportar video'}
        </button>
        <button
          type="button"
          className={
            showVideoSettings
              ? 'board__seqexport board__seqgear is-active'
              : 'board__seqexport board__seqgear'
          }
          onClick={() => setShowVideoSettings((value) => !value)}
          aria-expanded={showVideoSettings}
          title="Opciones de video"
          aria-label="Opciones de video"
        >
          ⚙
        </button>
      </div>

      {showVideoSettings && (
        <div className="board__videosettings">
          <label className="board__videosetting">
            <span>FPS</span>
            <select
              value={videoSettings.fps}
              onChange={(event) =>
                onChangeVideoSettings({
                  ...videoSettings,
                  fps: Number(event.target.value),
                })
              }
            >
              <option value={24}>24</option>
              <option value={30}>30</option>
              <option value={60}>60</option>
            </select>
          </label>
          <label className="board__videosetting">
            <span>Resolución</span>
            <select
              value={videoSettings.maxDim}
              onChange={(event) => {
                const maxDim = Number(event.target.value)
                onChangeVideoSettings({
                  ...videoSettings,
                  maxDim,
                  bitrate:
                    maxDim >= 1920
                      ? 8_000_000
                      : maxDim >= 1280
                        ? 5_000_000
                        : 2_500_000,
                })
              }}
            >
              <option value={960}>960 px</option>
              <option value={1280}>1280 px</option>
              <option value={1920}>1920 px</option>
            </select>
          </label>
          <label className="board__videosetting">
            <span>Bitrate</span>
            <select
              value={videoSettings.bitrate}
              onChange={(event) =>
                onChangeVideoSettings({
                  ...videoSettings,
                  bitrate: Number(event.target.value),
                })
              }
            >
              <option value={2_500_000}>2,5 Mbps</option>
              <option value={5_000_000}>5 Mbps</option>
              <option value={8_000_000}>8 Mbps</option>
            </select>
          </label>
        </div>
      )}

      <div className="board__seqlist">
        {steps.map((step, index) => {
          const active = index === activeStepIndex
          const editing = editingId === step.id
          return (
            <div
              key={step.id}
              className={active ? 'board__seqstep is-active' : 'board__seqstep'}
            >
              {editing ? (
                <input
                  className="board__seqinput"
                  value={draftName}
                  autoFocus
                  onChange={(event) => setDraftName(event.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') commitRename()
                    if (event.key === 'Escape') setEditingId(null)
                  }}
                  aria-label="Nombre del paso"
                />
              ) : (
                <button
                  type="button"
                  className="board__seqstep-main"
                  onClick={() => onSelectStep(index)}
                  onDoubleClick={() => beginRename(step)}
                  title={`${step.name}${step.tag ? ` · ${step.tag}` : ''}`}
                >
                  <span className="board__seqstep-num">{index + 1}</span>
                  <span className="board__seqstep-name">{step.name}</span>
                  {step.tag && (
                    <span className="board__seqstep-tag">{step.tag}</span>
                  )}
                </button>
              )}

              {active && !editing && (
                <div className="board__seqstep-actions">
                  <button
                    type="button"
                    className="board__seqaction"
                    onClick={() => beginRename(step)}
                    title="Renombrar paso"
                    aria-label="Renombrar paso"
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className={
                      tagId === step.id
                        ? 'board__seqaction is-active'
                        : 'board__seqaction'
                    }
                    onClick={() => toggleTag(step)}
                    title="Etiqueta del paso"
                    aria-label="Etiqueta del paso"
                  >
                    #
                  </button>
                  <button
                    type="button"
                    className="board__seqaction"
                    onClick={() => onDuplicateStep(step.id)}
                    title="Duplicar paso"
                    aria-label="Duplicar paso"
                  >
                    ⧉
                  </button>
                  <button
                    type="button"
                    className="board__seqaction board__seqaction--danger"
                    onClick={() => onRemoveStep(step.id)}
                    disabled={steps.length <= 1}
                    title="Eliminar paso"
                    aria-label="Eliminar paso"
                  >
                    ✕
                  </button>
                </div>
              )}

              {active && tagId === step.id && (
                <div className="board__seqtagedit">
                  <div className="board__seqtagedit-chips">
                    {TAG_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className={
                          draftTag === suggestion
                            ? 'board__seqtagedit-chip is-active'
                            : 'board__seqtagedit-chip'
                        }
                        onClick={() => setDraftTag(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                  <div className="board__seqtagedit-row">
                    <input
                      className="board__seqtagedit-input"
                      value={draftTag}
                      placeholder="Etiqueta…"
                      onChange={(event) => setDraftTag(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') commitTag()
                        if (event.key === 'Escape') setTagId(null)
                      }}
                      aria-label="Etiqueta personalizada"
                    />
                    <button
                      type="button"
                      className="board__seqtagedit-ok"
                      onClick={commitTag}
                    >
                      ✓
                    </button>
                    <button
                      type="button"
                      className="board__seqtagedit-clear"
                      onClick={() => {
                        onSetStepTag(tagId, undefined)
                        setTagId(null)
                      }}
                      title="Quitar etiqueta"
                      aria-label="Quitar etiqueta"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
