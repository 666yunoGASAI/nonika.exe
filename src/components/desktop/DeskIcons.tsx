/* Original pixel-style desktop icons (drawn on a 16×16 grid, scaled up). */
export type Kind = 'folder' | 'cam' | 'chart' | 'oops' | 'link' | 'note' | 'chat' | 'heart' | 'pad' | 'kbd' | 'star'

export function DeskIcon({ kind, tone = '#f29bd0' }: { kind: Kind; tone?: string }) {
  const p = { width: 44, height: 44, viewBox: '0 0 16 16', shapeRendering: 'crispEdges' as const, 'aria-hidden': true }
  const ink = '#4932c9'
  switch (kind) {
    case 'folder':
      return (
        <svg {...p}>
          <path d="M1 3h5l1 1h8v10H1z" fill={ink} />
          <path d="M2 4h4l1 1h7v8H2z" fill="#ffd9f0" />
          <path d="M2 7h12v6H2z" fill={tone} />
          {/* little bow */}
          <path d="M4 8h2v1h1v1h2V9h1V8h2v4h-2v-1H9v-1H7v1H6v1H4z" fill="#fff" />
          <path d="M7 9h2v2H7z" fill={ink} />
          <path d="M6 12h1v1H6zM9 12h1v1H9z" fill="#fff" />
        </svg>
      )
    case 'cam':
      return (
        <svg {...p}>
          <path d="M2 3h12v8H2z" fill={ink} />
          <path d="M3 4h10v6H3z" fill="#dff6f6" />
          <path d="M6 5h4v4H6z" fill="#f29bd0" />
          <path d="M7 6h1v1H7z" fill="#fff" />
          <path d="M6 11h4v2h2v1H4v-1h2z" fill={ink} />
          <path d="M12 4h1v1h-1z" fill="#ff5c8a" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...p}>
          <path d="M1 2h14v12H1z" fill={ink} />
          <path d="M2 3h12v10H2z" fill="#fff" />
          <path d="M3 10h2v2H3zM6 7h2v5H6zM9 8h2v4H9zM12 5h1v7h-1z" fill="#8a72c9" />
          <path d="M3 5h1v1H3zM4 4h1v1H4z" fill="#f29bd0" />
        </svg>
      )
    case 'oops':
      return (
        <svg {...p}>
          <path d="M7 1h2v1h1v2h1v2h1v2h1v2h1v3H1v-3h1V8h1V6h1V4h1V2h1z" fill={ink} />
          <path d="M7 3h2v2h1v2h1v2h1v3H4V9h1V7h1V5h1z" fill="#ffe9a8" />
          <path d="M7 5h2v4H7zM7 10h2v1H7z" fill={ink} />
        </svg>
      )
    case 'chat':
      return (
        <svg {...p}>
          <path d="M1 2h14v9H7l-3 3v-3H1z" fill={ink} />
          <path d="M2 3h12v7H6.5L5 11.5V10H2z" fill="#ffc8e8" />
          <path d="M4 5h8v1H4zM4 7h5v1H4z" fill={ink} />
          <path d="M12 7h1v1h-1z" fill="#ff3d7f" />
        </svg>
      )
    case 'heart':
      return (
        <svg {...p}>
          <path d="M2 4h1V3h4v1h2V3h4v1h1v5h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2z" fill={ink} />
          <path d="M3 5h1V4h2v1h1v1h2V5h1V4h2v1h1v3h-1v1h-1v1h-1v1h-1v1H8v-1H7v-1H6V9H5V8H4V8H3z" fill="#ff9fd6" />
          <path d="M4 5h2v1H4z" fill="#fff" />
        </svg>
      )
    case 'pad':
      return (
        <svg {...p}>
          <path d="M3 4h10v1h1v1h1v6h-1v1h-2v-1h-1v-1H5v1H4v1H2v-1H1V6h1V5h1z" fill={ink} />
          <path d="M3 5h10v1h1v6h-1v-1h-1v-1H4v1H3v1H2V6h1z" fill="#d9ccf5" />
          <path d="M4 6h1v1h1v1H5v1H4V8H3V7h1zM11 6h1v1h-1zM12 8h1v1h-1z" fill={ink} />
          <path d="M10 8h1v1h-1z" fill="#ff3d7f" />
        </svg>
      )
    case 'kbd':
      return (
        <svg {...p}>
          <path d="M1 5h14v7H1z" fill={ink} />
          <path d="M2 6h12v5H2z" fill="#dff6f6" />
          <path d="M3 7h1v1H3zM5 7h1v1H5zM7 7h1v1H7zM9 7h1v1H9zM11 7h2v1h-2zM4 9h8v1H4z" fill={ink} />
        </svg>
      )
    case 'star':
      return (
        <svg {...p}>
          <path d="M7 1h2v3h1v1h4v2h-1v1h-1v1h1v4h-2v-1H9v-1H7v1H5v1H3V9h1V8H3V7H2V5h4V4h1z" fill={ink} />
          <path d="M8 3h0v2h1v1h3v1h-1v1h-1v1h1v2h-1v-1H9V9H7v1H6v1H5V9h1V8H5V7H4V6h3V5h1z" fill="#ffe15c" />
        </svg>
      )
    case 'note':
      return (
        <svg {...p}>
          <path d="M3 1h8l2 2v12H3z" fill={ink} />
          <path d="M4 2h6v2h2v10H4z" fill="#fff" />
          <path d="M5 6h6v1H5zM5 8h6v1H5zM5 10h4v1H5z" fill="#b9a6e8" />
        </svg>
      )
    default:
      return (
        <svg {...p}>
          <path d="M1 1h14v14H1z" fill={ink} />
          <path d="M2 2h12v12H2z" fill={tone} />
          <path d="M5 4h7v7h-2V7.5L5.5 12 4 10.5 8.5 6H5z" fill="#fff" />
        </svg>
      )
  }
}

/* tiny bow used on folders in the explorer */
export function Bow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="bow">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="#fff">
        <path d="M12 12 C7 5 1.5 6.5 2 11.5 C2.5 16 8 16 12 12 Z" />
        <path d="M12 12 C17 5 22.5 6.5 22 11.5 C21.5 16 16 16 12 12 Z" />
        <path d="M11 13 L7.5 21 L10 20 L10.6 22 L12 13.5 Z" />
        <path d="M13 13 L16.5 21 L14 20 L13.4 22 L12 13.5 Z" />
      </g>
      <ellipse cx="12" cy="12.4" rx="2.2" ry="2.6" fill="#ff9fd6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
