import { setFocus } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { warmTrailer } from '../lib/trailer'
import { ActionButton } from './ActionButton'
import { PlayIcon } from './Icons'
import { TrailerOverlay } from './TrailerOverlay'

const FOCUS_KEY = 'trailer'

export function TrailerButton({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false)
  const wasOpen = useRef(false)

  useEffect(() => {
    warmTrailer()
  }, [])

  useEffect(() => {
    if (wasOpen.current && !open) setFocus(FOCUS_KEY)
    wasOpen.current = open
  }, [open])

  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <ActionButton focusKey={FOCUS_KEY} icon={<PlayIcon className="h-7 w-7" />} label="Trailer" onPress={() => setOpen(true)} />
      {open && <TrailerOverlay url={url} title={title} onClose={close} />}
    </>
  )
}
