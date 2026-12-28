interface IconProps {
  className?: string
}

const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function FilmIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4" />
    </svg>
  )
}

export function ListIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  )
}

export function SkipIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="m5 5 10 7-10 7V5ZM19 5v14" fill="currentColor" />
    </svg>
  )
}

export function TvIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <rect width="20" height="15" x="2" y="7" rx="2" />
      <path d="m17 2-5 5-5-5" />
    </svg>
  )
}

export function BookmarkIcon({ className = 'h-8 w-8', filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg {...stroke} fill={filled ? 'currentColor' : 'none'} className={className}>
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
    </svg>
  )
}

export function PlayIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.29-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
    </svg>
  )
}

export function PauseIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <rect x="6" y="4.5" width="4" height="15" rx="1.2" />
      <rect x="14" y="4.5" width="4" height="15" rx="1.2" />
    </svg>
  )
}

export function EnterFullscreenIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}

export function ExitFullscreenIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

export function OpenExternalIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </svg>
  )
}

export function RestartIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}

export function ChevronLeftIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

export function ChevronRightIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

export function XIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

export function SpeakerIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  )
}

export function CheckIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} strokeWidth={2.75} className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function StarIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} strokeWidth={3.5} fill="currentColor" className={className}>
      <path d="M12.00 3.70L14.88 8.74L20.56 9.92L16.66 14.21L17.29 19.98L12.00 17.60L6.71 19.98L7.34 14.21L3.44 9.92L9.12 8.74Z" />
    </svg>
  )
}

export function BoltIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" preserveAspectRatio="none" className={className}>
      <path d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" />
    </svg>
  )
}

export function DownloadIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
    </svg>
  )
}

export function SearchIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4.2-4.2" />
    </svg>
  )
}

export function BackspaceIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z" />
      <path d="m17 9-5 6M12 9l5 6" />
    </svg>
  )
}

export function SpaceIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M4 10v4h16v-4" />
    </svg>
  )
}

export function SubtitlesIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M6 12h3M13 12h5M6 16h7M17 16h1" />
    </svg>
  )
}

export function TextSizeIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg {...stroke} className={className}>
      <path d="M2 19 7.5 5 13 19M4 14h7M15 19l3.5-9L22 19M16.2 16h4.6" />
    </svg>
  )
}
