// Mounted once at the app root (inside the router) so Maki persists across
// pages. Loads late, after the page is idle, so it never affects first paint.
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useMakiSettings } from './settings'
import type { Runtime } from './engine/runtime'

export function Mascot() {
  const { hidden, sound } = useMakiSettings()
  const { pathname } = useLocation()
  const rt = useRef<Runtime | null>(null)
  const soundRef = useRef(sound)
  soundRef.current = sound

  useEffect(() => {
    if (hidden || pathname.startsWith('/dev/mascot')) return
    let cancelled = false
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    const id = idle(() => {
      void import('./engine/runtime').then(async (m) => {
        const r = await m.startMaki({ sound: soundRef.current })
        if (cancelled) r.destroy()
        else rt.current = r
      })
    })
    return () => {
      cancelled = true
      cancelIdle(id)
      rt.current?.destroy()
      rt.current = null
    }
    // the dev preview page has its own players; skip the live Maki there
  }, [hidden, pathname.startsWith('/dev/mascot')])

  useEffect(() => rt.current?.setSound(sound), [sound])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    rt.current?.route()
  }, [pathname])

  return null
}
