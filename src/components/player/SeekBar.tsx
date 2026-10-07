interface Props {
  current: number
  duration: number
  buffered: number
  active: boolean
}

const ratio = (value: number, total: number) => (total > 0 ? Math.min(1, Math.max(0, value / total)) : 0)

export function SeekBar({ current, duration, buffered, active }: Props) {
  const played = ratio(current, duration)

  return (
    <div className="relative flex h-7 items-center">
      <div className={`relative w-full overflow-hidden rounded-full bg-white/20 transition-[height] duration-200 ${active ? 'h-3' : 'h-2'}`}>
        <div
          className="absolute inset-0 origin-left bg-white/30 transition-transform duration-200 ease-linear"
          style={{ transform: `scaleX(${ratio(buffered, duration)})` }}
        />
        <div
          className="absolute inset-0 origin-left bg-brand transition-transform duration-200 ease-linear"
          style={{ transform: `scaleX(${played})` }}
        />
      </div>
      <div
        className={`absolute top-1/2 h-7 w-7 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.55),0_0_0_6px_rgba(18,183,106,0.3)] transition-[transform,left] duration-200 ease-linear ${
          active ? '-translate-x-1/2 -translate-y-1/2 scale-100' : '-translate-x-1/2 -translate-y-1/2 scale-0'
        }`}
        style={{ left: `${played * 100}%` }}
      />
    </div>
  )
}
