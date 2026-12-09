import { useId } from 'react'
import type { MarkerType } from '../../types/board'

type Props = {
  type: MarkerType
  color: string
  size?: number
}

export default function MarkerGlyph({ type, color, size = 24 }: Props) {
  const clipId = useId()
  const spikeMaskId = useId()

  return (
    <svg
      viewBox="-24 -24 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      {type === 'spike' && (
        <svg x={-24} y={-24} width={48} height={48} viewBox="0 0 100 100">
          <defs>
            <mask id={spikeMaskId}>
              <rect width="100" height="100" fill="white" />
              <circle cx="50" cy="46" r="21.5" fill="black" />
              <rect x="48.2" y="10" width="3.6" height="22" fill="black" />
              <rect
                x="48.2"
                y="10"
                width="3.6"
                height="22"
                fill="black"
                transform="rotate(120 50 46)"
              />
              <rect
                x="48.2"
                y="10"
                width="3.6"
                height="22"
                fill="black"
                transform="rotate(240 50 46)"
              />
              <g transform="translate(26, 26)">
                <rect
                  x="-2.2"
                  y="-4.5"
                  width="4.4"
                  height="4.5"
                  rx="0.8"
                  fill="black"
                />
                <rect
                  x="-5.5"
                  y="0"
                  width="11"
                  height="3.2"
                  rx="1"
                  fill="black"
                />
              </g>
              <g transform="translate(74, 26)">
                <rect
                  x="-2.2"
                  y="-4.5"
                  width="4.4"
                  height="4.5"
                  rx="0.8"
                  fill="black"
                />
                <rect
                  x="-5.5"
                  y="0"
                  width="11"
                  height="3.2"
                  rx="1"
                  fill="black"
                />
              </g>
              <g transform="translate(50, 74)">
                <rect
                  x="-2.2"
                  y="-4.5"
                  width="4.4"
                  height="4.5"
                  rx="0.8"
                  fill="black"
                />
                <rect
                  x="-5.5"
                  y="0"
                  width="11"
                  height="3.2"
                  rx="1"
                  fill="black"
                />
              </g>
            </mask>
          </defs>
          <path
            d="M 21 15 L 79 15 C 86 15, 90 21, 86.5 27.5 L 56.5 82 C 53.5 87.5, 46.5 87.5, 43.5 82 L 13.5 27.5 C 10 21, 14 15, 21 15 Z"
            fill={color}
            mask={`url(#${spikeMaskId})`}
          />
          <path
            fillRule="evenodd"
            fill={color}
            d="M 50 28.5 L 65.2 37.25 L 65.2 54.75 L 50 63.5 L 34.8 54.75 L 34.8 37.25 Z M 50 37.5 L 42.6 41.75 L 42.6 50.25 L 50 54.5 L 57.4 50.25 L 57.4 41.75 Z"
          />
        </svg>
      )}

      {type === 'caution' && (
        <>
          <defs>
            <clipPath id={clipId}>
              <path d="M0 -21 L21 15 L-21 15 Z" />
            </clipPath>
          </defs>
          <path
            d="M0 -21 L21 15 L-21 15 Z"
            fill={color}
            stroke="#0c0e11"
            strokeWidth={2}
          />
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
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-11}
            stroke={color}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={0}
            x2={9}
            y2={0}
            stroke={color}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </>
      )}

      {type === 'dead' && (
        <>
          <line
            x1={-13}
            y1={-13}
            x2={13}
            y2={13}
            stroke="#0c0e11"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <line
            x1={13}
            y1={-13}
            x2={-13}
            y2={13}
            stroke="#0c0e11"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <line
            x1={-13}
            y1={-13}
            x2={13}
            y2={13}
            stroke={color}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <line
            x1={13}
            y1={-13}
            x2={-13}
            y2={13}
            stroke={color}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
        </>
      )}

      {type === 'anchor' && (
        <g
          fill="none"
          stroke={color}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx={0} cy={-15} r={4} />
          <line x1={0} y1={-11} x2={0} y2={16} />
          <line x1={-9} y1={-7} x2={9} y2={-7} />
          <path d="M -13 5 C -13 14 -7 18 0 18 C 7 18 13 14 13 5" />
          <path d="M -17 8 L -13 5 L -10 9" />
          <path d="M 17 8 L 13 5 L 10 9" />
        </g>
      )}
    </svg>
  )
}
