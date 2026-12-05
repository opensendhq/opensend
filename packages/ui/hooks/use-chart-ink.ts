import { deriveChartInk, parseCssColor, toHex } from '#ui/lib/chart-ink'
import { getServerSnapshot } from '#ui/lib/chart-ink-snapshot'
import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import { DARK_CLASS, PROBE_TOKEN } from '#ui/constants/hooks'
import type { ChartInk, ChartInkSurface } from '#ui/types/types/lib'
import type { CachedChartInk } from '#ui/types/interfaces/hooks'
import { CHART_INK_SURFACES, FALLBACK_ACCENT } from '#ui/constants/lib'
import { APP_MARK_COLOR } from '@repo/api/constants/app-logo'

export const ChartAccentContext = createContext<string | null>(APP_MARK_COLOR)

const listeners = new Set<() => void>()

let probe: HTMLSpanElement | null = null
let observer: MutationObserver | null = null

let cached: CachedChartInk | null = null

function ensureProbe(): HTMLSpanElement {
  if (probe?.isConnected) return probe
  probe = document.createElement('span')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText = `position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;background-color:${PROBE_TOKEN}`
  document.body.appendChild(probe)
  return probe
}

function readKey(): string {
  const surface: ChartInkSurface = document.documentElement.classList.contains(DARK_CLASS)
    ? CHART_INK_SURFACES.DARK
    : CHART_INK_SURFACES.LIGHT
  const resolved = parseCssColor(getComputedStyle(ensureProbe()).backgroundColor)
  const accent = resolved
    ? toHex(resolved)
    : document.documentElement.style.getPropertyValue('--mainBlue').trim() || FALLBACK_ACCENT
  return `${accent}|${surface}`
}

function inkFor(key: string): ChartInk {
  const [accent, surface] = key.split('|')
  return deriveChartInk(
    accent ?? FALLBACK_ACCENT,
    surface === CHART_INK_SURFACES.DARK ? CHART_INK_SURFACES.DARK : CHART_INK_SURFACES.LIGHT,
  )
}

function refresh(): boolean {
  const key = readKey()
  if (cached?.key === key) return false
  cached = { key, ink: inkFor(key) }
  return true
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  if (!observer) {
    observer = new MutationObserver(() => {
      if (!refresh()) return
      for (const listener of listeners) listener()
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    })
    refresh()
  }
  return () => {
    listeners.delete(onChange)
    if (listeners.size > 0) return
    observer?.disconnect()
    observer = null
    probe?.remove()
    probe = null
    cached = null
  }
}

function getSnapshot(): ChartInk {
  if (!cached) {
    const key = readKey()
    cached = { key, ink: inkFor(key) }
  }
  return cached.ink
}

export function useChartInk(): ChartInk {
  const shared = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const accent = useContext(ChartAccentContext)
  return useMemo(
    () => (accent ? deriveChartInk(accent, shared.surface) : shared),
    [accent, shared],
  )
}
