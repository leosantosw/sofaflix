import { useSyncExternalStore } from 'react'
import { inputMode, subscribeInputMode } from '../navigation/inputMode'

export const usePointerMode = () => useSyncExternalStore(subscribeInputMode, inputMode) === 'pointer'
