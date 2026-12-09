import type { MouseEvent, ReactNode } from 'react'

type Props = {
  targetId: string
  children: ReactNode
}

export default function SkipLink({ targetId, children }: Props) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(targetId)
    if (!target) return
    event.preventDefault()
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }

  return (
    <a className="skip-link" href={`#${targetId}`} onClick={handleClick}>
      {children}
    </a>
  )
}
