import { useEffect, useRef, useState } from 'react'
import type {
  RoomConnectionStatus,
  RoomMember,
  RoomProfile,
} from '../../types/room'
import { ROOM_CURSOR_COLORS } from '../../lib/roomSync'

type Props = {
  configured: boolean
  clientId: string
  roomCode: string | null
  shareUrl: string
  status: RoomConnectionStatus
  errorMessage: string | null
  profile: RoomProfile
  members: RoomMember[]
  isHost: boolean
  followHost: boolean
  disabled?: boolean
  onToggleFollowHost: (next: boolean) => void
  onCreateRoom: (profile: RoomProfile) => void
  onJoinRoom: (codeOrUrl: string, profile: RoomProfile) => string | null
  onLeaveRoom: () => void
  onUpdateProfile: (profile: RoomProfile) => void
  onNotice?: (message: string) => void
}

function statusLabel(status: RoomConnectionStatus): string {
  switch (status) {
    case 'connected':
      return 'En vivo'
    case 'connecting':
      return 'Conectando…'
    case 'error':
      return 'Sin conexión'
    default:
      return 'Local'
  }
}

function initials(name: string): string {
  const clean = name.trim()
  if (!clean) return 'AG'
  const parts = clean.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}

export default function RoomControl({
  configured,
  clientId,
  roomCode,
  shareUrl,
  status,
  errorMessage,
  profile,
  members,
  isHost,
  followHost,
  disabled = false,
  onToggleFollowHost,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onUpdateProfile,
  onNotice,
}: Props) {
  const [open, setOpen] = useState(false)
  const [joinInput, setJoinInput] = useState('')
  const [draftName, setDraftName] = useState(profile.name)
  const [draftColor, setDraftColor] = useState(profile.color)
  const [copied, setCopied] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const copyTimerRef = useRef<number>(0)

  useEffect(() => {
    setDraftName(profile.name)
    setDraftColor(profile.color)
  }, [profile.name, profile.color])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (!wrapRef.current?.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  async function copyLink() {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      onNotice?.('Enlace de sala copiado')
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      onNotice?.('No se pudo copiar el enlace')
    }
  }

  function currentDraftProfile(): RoomProfile {
    return {
      name: draftName.trim().slice(0, 24) || 'Agente',
      color: draftColor,
    }
  }

  function handleCreate() {
    if (!configured || disabled) return
    onCreateRoom(currentDraftProfile())
    setOpen(false)
  }

  function handleJoin(event: React.FormEvent) {
    event.preventDefault()
    if (!configured || disabled) return
    const joined = onJoinRoom(joinInput, currentDraftProfile())
    if (joined) {
      setJoinInput('')
      setOpen(false)
    }
  }

  function handleSaveProfile() {
    onUpdateProfile(currentDraftProfile())
  }

  const inRoom = roomCode !== null && status !== 'idle'
  const visibleMembers = members.slice(0, 4)
  const overflowCount = Math.max(0, members.length - visibleMembers.length)

  return (
    <div className="board__room" ref={wrapRef}>
      {inRoom ? (
        <div className="board__roombar">
          <button
            type="button"
            className={`boardpage__btn board__roompill is-${status}`}
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="dialog"
            title={`Sala ${roomCode} · ${statusLabel(status)}`}
          >
            <span
              className={`board__roomdot is-${status}`}
              aria-hidden="true"
            />
            <span className="board__roomcode">{roomCode}</span>
            <span className="board__roomcaret" aria-hidden="true">
              ▾
            </span>
          </button>

          {visibleMembers.length > 0 && (
            <div className="board__avatars" aria-label="Miembros conectados">
              {visibleMembers.map((member) => (
                <span
                  key={member.id}
                  className={
                    member.role === 'host'
                      ? 'board__avatar is-host'
                      : 'board__avatar'
                  }
                  style={
                    { '--member-color': member.color } as React.CSSProperties
                  }
                  title={`${member.name}${member.id === clientId ? ' (tú)' : ''} · ${
                    member.role === 'host' ? 'Host' : 'Miembro'
                  } · Paso ${member.activeStepIndex + 1}`}
                >
                  {initials(member.name)}
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="board__avatar board__avatar--more">
                  +{overflowCount}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            className="boardpage__btn"
            onClick={copyLink}
            disabled={!shareUrl}
            title="Copiar enlace de invitación"
          >
            {copied ? 'Copiado' : 'Copiar enlace'}
          </button>

          <button
            type="button"
            className="boardpage__btn boardpage__btn--danger"
            onClick={() => {
              setOpen(false)
              onLeaveRoom()
            }}
            disabled={disabled}
            title="Salir de la sala"
          >
            Salir
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={
            configured
              ? 'boardpage__btn board__roomtrigger'
              : 'boardpage__btn board__roomtrigger is-unconfigured'
          }
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="dialog"
          title={
            configured
              ? 'Crear o unirse a una sala en vivo'
              : 'Salas en vivo sin configurar (faltan variables de Supabase)'
          }
        >
          <span className="board__roomdot is-idle" aria-hidden="true" />
          <span>Sala en vivo</span>
        </button>
      )}

      {open && (
        <div
          className="board__roompopover"
          role="dialog"
          aria-label="Sala colaborativa en vivo"
        >
          {!configured ? (
            <div className="board__roomnotice">
              <strong>Sala en vivo deshabilitada</strong>
              <p>
                Define <code>VITE_SUPABASE_URL</code> y{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> para habilitar la
                colaboración en tiempo real. El modo local sigue funcionando con
                normalidad.
              </p>
            </div>
          ) : inRoom ? (
            <div className="board__roompanel">
              <div className="board__roomhead">
                <div>
                  <span className="board__roomlabel">Sala activa</span>
                  <strong className="board__roomtitle">{roomCode}</strong>
                </div>
                <span className={`board__roomstatus is-${status}`}>
                  {statusLabel(status)}
                </span>
              </div>

              {errorMessage && (
                <p className="board__roomerror" role="alert">
                  {errorMessage}
                </p>
              )}

              <label className="board__roomtoggle">
                <input
                  type="checkbox"
                  checked={isHost ? false : followHost}
                  disabled={isHost}
                  onChange={(event) => onToggleFollowHost(event.target.checked)}
                />
                <span>
                  {isHost
                    ? 'Eres el Host de esta sala'
                    : 'Seguir al Host al cambiar de paso'}
                </span>
              </label>

              <div className="board__roomsection">
                <span className="board__roomlabel">Tu perfil</span>
                <div className="board__roomprofile">
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    placeholder="Tu apodo"
                    aria-label="Apodo en la sala"
                    onChange={(event) => setDraftName(event.target.value)}
                    onBlur={handleSaveProfile}
                  />
                  <button
                    type="button"
                    className="boardpage__btn"
                    onClick={handleSaveProfile}
                  >
                    Aplicar
                  </button>
                </div>
                <div
                  className="board__roomcolors"
                  role="group"
                  aria-label="Color de cursor"
                >
                  {ROOM_CURSOR_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={
                        draftColor === hex
                          ? 'board__roomcolor is-active'
                          : 'board__roomcolor'
                      }
                      style={{ '--swatch': hex } as React.CSSProperties}
                      aria-label={`Color ${hex}`}
                      aria-pressed={draftColor === hex}
                      onClick={() => {
                        setDraftColor(hex)
                        onUpdateProfile({
                          name: draftName.trim().slice(0, 24) || 'Agente',
                          color: hex,
                        })
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="board__roomsection">
                <span className="board__roomlabel">
                  Miembros ({members.length})
                </span>
                <ul className="board__roommembers">
                  {members.map((member) => (
                    <li key={member.id} className="board__roommember">
                      <span
                        className="board__roommember-dot"
                        style={{ backgroundColor: member.color }}
                        aria-hidden="true"
                      />
                      <span className="board__roommember-name">
                        {member.name}
                        {member.id === clientId ? ' (tú)' : ''}
                      </span>
                      <span className="board__roommember-meta">
                        {member.role === 'host' ? 'Host' : 'Miembro'} · P
                        {member.activeStepIndex + 1}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="board__roomfooter">
                <button
                  type="button"
                  className="boardpage__btn"
                  onClick={copyLink}
                  disabled={!shareUrl}
                >
                  {copied ? '¡Enlace copiado!' : 'Copiar enlace'}
                </button>
                <button
                  type="button"
                  className="boardpage__btn boardpage__btn--danger"
                  onClick={() => {
                    setOpen(false)
                    onLeaveRoom()
                  }}
                  disabled={disabled}
                >
                  Salir de la sala
                </button>
              </div>
            </div>
          ) : (
            <div className="board__roompanel">
              <div className="board__roomsection">
                <span className="board__roomlabel">Tu identidad</span>
                <input
                  type="text"
                  className="board__roominput"
                  value={draftName}
                  maxLength={24}
                  placeholder="Tu apodo"
                  aria-label="Apodo"
                  onChange={(event) => setDraftName(event.target.value)}
                />
                <div
                  className="board__roomcolors"
                  role="group"
                  aria-label="Color de cursor"
                >
                  {ROOM_CURSOR_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={
                        draftColor === hex
                          ? 'board__roomcolor is-active'
                          : 'board__roomcolor'
                      }
                      style={{ '--swatch': hex } as React.CSSProperties}
                      aria-label={`Color ${hex}`}
                      aria-pressed={draftColor === hex}
                      onClick={() => setDraftColor(hex)}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="board__roomcreate"
                onClick={handleCreate}
                disabled={disabled}
              >
                Crear sala nueva
              </button>

              <form className="board__roomjoin" onSubmit={handleJoin}>
                <input
                  type="text"
                  value={joinInput}
                  placeholder="Código o enlace (?room=...)"
                  aria-label="Código o enlace de sala"
                  onChange={(event) => setJoinInput(event.target.value)}
                />
                <button
                  type="submit"
                  className="boardpage__btn"
                  disabled={disabled || !joinInput.trim()}
                >
                  Unirse
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
