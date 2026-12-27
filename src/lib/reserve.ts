import { COMFORTABLE_HEADROOM, RESERVES_S, TIGHT_HEADROOM, TV_BUFFER_BYTES } from '../config'

export type HoldReason = 'start' | 'seek' | 'stall'

function reservesFor(needed: number | null, speed: number | null) {
  if (needed === null || speed === null) return RESERVES_S.normal
  const headroom = speed / needed
  if (headroom >= COMFORTABLE_HEADROOM) return RESERVES_S.comfortable
  return headroom < TIGHT_HEADROOM ? RESERVES_S.tight : RESERVES_S.normal
}

export function reserveFor(reason: HoldReason, needed: number | null, speed: number | null) {
  const wanted = reservesFor(needed, speed)[reason]
  return needed === null ? wanted : Math.min(wanted, (TV_BUFFER_BYTES * 8) / (needed * 1e6))
}
