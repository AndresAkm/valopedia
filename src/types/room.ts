import type { BoardContent } from './board'

export type RoomRole = 'host' | 'member'

export type RoomConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error'

export interface RoomProfile {
  name: string
  color: string
}

export interface RoomPresencePayload {
  id: string
  name: string
  color: string
  activeStepIndex: number
  joinedAt: number
  isCreator: boolean
}

export interface RoomMember extends RoomPresencePayload {
  role: RoomRole
}

export interface RemoteCursor {
  id: string
  name: string
  color: string
  x: number
  y: number
  stepIndex: number
  updatedAt: number
}

export interface RemoteDragPreview {
  tokenId: string
  senderId: string
  stepIndex: number
  x?: number
  y?: number
  rotationDeg?: number
  scaleMultiplier?: number
  widthMultiplier?: number
  updatedAt: number
}

export interface CursorBroadcastPayload {
  senderId: string
  name: string
  color: string
  x: number
  y: number
  stepIndex: number
}

export interface DragPreviewBroadcastPayload {
  senderId: string
  tokenId: string
  stepIndex: number
  x?: number
  y?: number
  rotationDeg?: number
  scaleMultiplier?: number
  widthMultiplier?: number
  cx?: number
  cy?: number
  name?: string
  color?: string
}

export interface BoardStateBroadcastPayload {
  senderId: string
  mapId: string
  content: BoardContent
  sentAt: number
}

export interface RoomStateBroadcastPayload {
  senderId: string
  targetId?: string
  mapId: string
  content: BoardContent
  sentAt: number
}

export interface RequestStateBroadcastPayload {
  senderId: string
}
