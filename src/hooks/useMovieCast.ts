import { useEffect, useState } from 'react'
import { getMovieCast, type Actor } from '../api/extras'

const NONE: Actor[] = []

export function useMovieCast(id: number) {
  const [cast, setCast] = useState<Actor[] | null>(null)

  useEffect(() => {
    let current = true
    getMovieCast(id).then(
      (actors) => current && setCast(actors),
      () => current && setCast(NONE),
    )
    return () => {
      current = false
    }
  }, [id])

  return cast
}
