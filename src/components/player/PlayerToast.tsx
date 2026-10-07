import { useEffect, useState, type ReactNode } from 'react'

const TOAST_MS = 3200

export function PlayerToast({ icon, message }: { icon: ReactNode; message: string }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div
      className={`pointer-events-none absolute right-16 top-14 flex animate-slide-in items-center gap-3 rounded-full bg-zinc-950/80 px-6 py-3 text-xl font-semibold text-zinc-100 shadow-lg shadow-black/40 ring-1 ring-white/10 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <span className="text-brand">{icon}</span>
      {message}
    </div>
  )
}
