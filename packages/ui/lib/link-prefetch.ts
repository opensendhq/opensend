import {
  LINK_PREFETCH_FOCUS_MS,
  LINK_PREFETCH_GAP_MS,
  LINK_PREFETCH_IDLE_FALLBACK_MS,
  LINK_PREFETCH_IDLE_OPTIONS,
  LINK_PREFETCH_NAV_SELECTOR,
  LINK_PREFETCH_REDUCED_DATA_QUERY,
  LINK_PREFETCH_SCAN_DELAY_MS,
  LINK_PREFETCH_SELECTOR,
  LINK_PREFETCH_SELF_TARGET,
  LINK_PREFETCH_SKIP_SELECTOR,
  LINK_PREFETCH_SLOW_NETWORKS,
  LINK_PREFETCH_VIEWPORT_CAP,
} from '#ui/constants/link-prefetch'
import type { NavigatorWithConnection } from '#ui/types/interfaces/link-prefetch'
import { POINTER_KINDS } from '#ui/constants/ui'

const admitted = new Set<string>()

const prefetchableLink = (target: EventTarget | null): HTMLAnchorElement | null => {
  if (!(target instanceof Element)) return null
  const anchor = target.closest<HTMLAnchorElement>(LINK_PREFETCH_SELECTOR)
  if (!anchor || anchor.closest(LINK_PREFETCH_SKIP_SELECTOR)) return null
  if (anchor.target && anchor.target !== LINK_PREFETCH_SELF_TARGET) return null
  return anchor.origin === window.location.origin ? anchor : null
}

export const prefetchablePage = (target: EventTarget | null): string | null => {
  const pathname = prefetchableLink(target)?.pathname
  return !pathname || pathname === window.location.pathname ? null : pathname
}

export const prefetchableAddress = (target: EventTarget | null): string | null => {
  const link = prefetchableLink(target)
  if (!link) return null
  const { pathname, search } = window.location
  const address = `${link.pathname}${link.search}`
  return address === `${pathname}${search}` ? null : address
}

const connectionOf = () => (navigator as NavigatorWithConnection).connection

export const prefetchWanted = (): boolean => navigator.onLine && !connectionOf()?.saveData

export const viewportPrefetchWanted = (): boolean =>
  prefetchWanted() &&
  !LINK_PREFETCH_SLOW_NETWORKS.has(connectionOf()?.effectiveType ?? '') &&
  !window.matchMedia(LINK_PREFETCH_REDUCED_DATA_QUERY).matches &&
  !document.hidden

export const whenIdle = (run: () => void): (() => void) => {
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, LINK_PREFETCH_IDLE_OPTIONS)
    return () => window.cancelIdleCallback(handle)
  }
  const timer = window.setTimeout(run, LINK_PREFETCH_IDLE_FALLBACK_MS)
  return () => window.clearTimeout(timer)
}

export const watchLinkIntent = (
  onIntent: (page: string) => void,
  dwell: number,
  pageOf: (target: EventTarget | null) => string | null,
): (() => void) => {
  let timer = 0
  let pending: string | null = null

  const fire = (page: string): void => {
    if (prefetchWanted()) onIntent(page)
  }

  const clear = (): void => {
    window.clearTimeout(timer)
    timer = 0
    pending = null
  }

  const later = (page: string, wait: number): void => {
    if (pending === page) return
    clear()
    pending = page
    timer = window.setTimeout(() => {
      pending = null
      fire(page)
    }, wait)
  }

  const onOver = (event: PointerEvent): void => {
    if (event.pointerType !== POINTER_KINDS.MOUSE) return
    const page = pageOf(event.target)
    if (page) later(page, dwell)
  }

  const onOut = (event: PointerEvent): void => {
    if (!pending || !(event.target instanceof Element)) return
    const anchor = event.target.closest(LINK_PREFETCH_SELECTOR)
    const next = event.relatedTarget
    if (anchor && next instanceof Node && anchor.contains(next)) return
    clear()
  }

  const onFocus = (event: FocusEvent): void => {
    const page = pageOf(event.target)
    if (page) later(page, LINK_PREFETCH_FOCUS_MS)
  }

  const onDown = (event: PointerEvent): void => {
    const page = pageOf(event.target)
    if (!page) return
    clear()
    fire(page)
  }

  document.addEventListener('pointerover', onOver, true)
  document.addEventListener('pointerout', onOut, true)
  document.addEventListener('focusin', onFocus, true)
  document.addEventListener('pointerdown', onDown, true)

  return () => {
    clear()
    document.removeEventListener('pointerover', onOver, true)
    document.removeEventListener('pointerout', onOut, true)
    document.removeEventListener('focusin', onFocus, true)
    document.removeEventListener('pointerdown', onDown, true)
  }
}

export const watchNavLinks = (admit: (page: string) => void): (() => void) => {
  if (typeof IntersectionObserver === 'undefined' || !viewportPrefetchWanted()) return () => {}

  const queue: string[] = []
  let count = 0
  let busy = false
  let gap = 0
  let stopIdle: (() => void) | null = null
  let observer: IntersectionObserver | null = null

  const next = (): void => {
    busy = true
    stopIdle = whenIdle(() => {
      stopIdle = null
      const page = queue.shift()
      if (!page || count >= LINK_PREFETCH_VIEWPORT_CAP || !viewportPrefetchWanted()) {
        busy = false
        return
      }
      count += 1
      admitted.add(page)
      admit(page)
      gap = window.setTimeout(() => {
        gap = 0
        if (queue.length > 0) next()
        else busy = false
      }, LINK_PREFETCH_GAP_MS)
    })
  }

  const start = window.setTimeout(() => {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer?.unobserve(entry.target)
        const page = prefetchablePage(entry.target)
        if (!page || admitted.has(page) || queue.includes(page)) continue
        queue.push(page)
        if (!busy) next()
      }
    })
    for (const link of Array.from(document.querySelectorAll(LINK_PREFETCH_NAV_SELECTOR))) {
      observer.observe(link)
    }
  }, LINK_PREFETCH_SCAN_DELAY_MS)

  return () => {
    window.clearTimeout(start)
    window.clearTimeout(gap)
    stopIdle?.()
    observer?.disconnect()
    queue.length = 0
  }
}
