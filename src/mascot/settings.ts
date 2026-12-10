// Maki's saved settings (footer toggles). Kept in localStorage.
import { useSyncExternalStore } from 'react'

export type MakiSettings = { hidden: boolean; sound: boolean }
const KEY = 'maki:settings'
const DEFAULTS: MakiSettings = { hidden: false, sound: true }

function read(): MakiSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

let current = typeof window === 'undefined' ? DEFAULTS : read()
const listeners = new Set<() => void>()

export const makiSettings = {
  get: () => current,
  set(patch: Partial<MakiSettings>) {
    current = { ...current, ...patch }
    try {
      localStorage.setItem(KEY, JSON.stringify(current))
    } catch {
      /* private mode: keep it for this visit only */
    }
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useMakiSettings() {
  return useSyncExternalStore(makiSettings.subscribe, makiSettings.get, () => DEFAULTS)
}
