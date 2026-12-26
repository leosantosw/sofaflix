import { subtitleStyle } from './style'

const DESIGN_HEIGHT = 1080
const observed = new WeakSet<TextTrack>()
let styleElement: HTMLStyleElement | null = null

export function applyCueStyle() {
  if (!styleElement) {
    styleElement = document.createElement('style')
    document.head.append(styleElement)
  }
  const fontSize = (subtitleStyle().size.css * window.innerHeight) / DESIGN_HEIGHT
  styleElement.textContent = `video::cue { background: rgba(0, 0, 0, .62); color: #fff; font-size: ${fontSize}px; text-shadow: 0 2px 4px rgba(0, 0, 0, .9); }`
}

function layout(track: TextTrack) {
  const line = subtitleStyle().position.css
  for (const cue of Array.from(track.cues ?? []) as VTTCue[]) {
    if (!cue.snapToLines && cue.line === line) continue
    cue.snapToLines = false
    cue.line = line
  }
}

export function layoutCues(track: TextTrack) {
  layout(track)
  if (observed.has(track)) return
  observed.add(track)
  track.addEventListener('cuechange', () => layout(track))
}
