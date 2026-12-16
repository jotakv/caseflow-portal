import type { StatusIcon } from '../constants/requestStatus'

/** Iconos de trazo (24x24, trazo 2) de un único estilo. Decorativos: el texto acompaña siempre. */
const PATHS: Record<string, string> = {
  draft: 'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM14.5 7.5l2 2',
  sent: 'M4 12l16-8-6 16-3-7-7-1zM11 13l9-9',
  review: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  process: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  action: 'M12 3l9.5 17h-19L12 3zM12 10v4M12 17h.01',
  approved: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l2.7 2.7L16 9.8',
  rejected: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9l6 6M15 9l-6 6',
  closed: 'M4 7h16v4H4zM6 11v8h12v-8M10 15h4',
  unknown: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16h.01',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M6 9l6 6 6-6',
  login: 'M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
}

/** Iconos que indican dirección de lectura y deben reflejarse en RTL. */
const DIRECTIONAL = new Set(['back'])

export type IconName = StatusIcon | keyof typeof PATHS | 'back'

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const d = name === 'back' ? 'M15 6l-6 6 6 6' : PATHS[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={DIRECTIONAL.has(name) ? 'icon-directional' : undefined}
    >
      <path d={d} />
    </svg>
  )
}
