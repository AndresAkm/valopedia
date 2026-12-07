import { useId } from 'react'
import type { MarkerType } from '../../types/board'

type Props = {
  type: MarkerType
  color: string
  size?: number
}

export default function MarkerGlyph({ type, color, size = 24 }: Props) {
  const clipId = useId()

  return (
    <svg
      viewBox="-24 -24 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      {type === 'spike' && (
        <polygon points="0,-13.2 13.2,0 0,13.2 -13.2,0" fill={color} />
      )}

      {type === 'caution' && (
        <>
          <defs>
            <clipPath id={clipId}>
              <path d="M0 -21 L21 15 L-21 15 Z" />
            </clipPath>
          </defs>
          <path d="M0 -21 L21 15 L-21 15 Z" fill={color} stroke="#0c0e11" strokeWidth={2} />
          <g clipPath={`url(#${clipId})`}>
            <rect x={-4} y={-7} width={8} height={14} rx={2} fill="#ffffff" />
            <circle cy={11} r={4} fill="#ffffff" />
          </g>
        </>
      )}

      {type === 'watching' && (
        <>
          <path
            d="M-19 0 C-19 -13 19 -13 19 0 C19 13 -19 13 -19 0 Z"
            fill="none"
            stroke={color}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <circle r={7} fill={color} />
        </>
      )}

      {type === 'support' && (
        <>
          <line
            x1={-10}
            y1={-20}
            x2={-10}
            y2={20}
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path d="M-10 -18 L18 -8 L-10 2 Z" fill={color} />
        </>
      )}

      {type === 'mark' && (
        <>
          <circle r={18} fill="none" stroke={color} strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-11} stroke={color} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={9} y2={0} stroke={color} strokeWidth={4.5} strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
