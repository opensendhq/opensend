import {
  ANALYTICS_CLARITY_ID,
  ANALYTICS_CLARITY_MASK,
  ANALYTICS_CLARITY_MASK_ON,
  ANALYTICS_CLARITY_ORIGIN,
  ANALYTICS_CLARITY_SCRIPT_ID,
  ANALYTICS_GOOGLE_ID,
  ANALYTICS_GOOGLE_ORIGIN,
  ANALYTICS_GOOGLE_SCRIPT_ID,
  ANALYTICS_HELD_PATHS,
  ANALYTICS_HOTJAR_ID,
  ANALYTICS_HOTJAR_MASK,
  ANALYTICS_HOTJAR_ORIGIN,
  ANALYTICS_HOTJAR_SCRIPT_ID,
  ANALYTICS_HOTJAR_VERSION,
  ANALYTICS_IGNORED_ID,
  ANALYTICS_QUERY_MARK,
  ANALYTICS_SCRIPT_PRIORITY,
} from '@/constants/analytics'
import type {
  AnalyticsIds,
  AnalyticsQueue,
  AnalyticsTool,
  AnalyticsWindow,
} from '@/types/interfaces/analytics'
import { CLARITY_PATHS, GOOGLE_TAG_PATHS, HOTJAR_PATHS } from '@repo/api/constants/vendor-paths'
import { DASHBOARD_SIGN_IN_NEXT_PARAM } from '@/constants/dashboard-gate'
import { fillPath } from '@repo/api/constants/paths'
import { whenIdle } from '@repo/ui/lib/link-prefetch'

const hostOf = (): AnalyticsWindow => window as unknown as AnalyticsWindow

const queueOf = (): AnalyticsQueue => {
  const queue: AnalyticsQueue = function queued() {
    queue.q = queue.q ?? []
    queue.q.push(arguments)
  }
  return queue
}

const validId = (id: string, pattern: RegExp): string => {
  if (!id) return ''
  if (pattern.test(id)) return id
  console.warn(ANALYTICS_IGNORED_ID, id)
  return ''
}

const googleTool = (id: string): AnalyticsTool => ({
  script: ANALYTICS_GOOGLE_SCRIPT_ID,
  src: `${ANALYTICS_GOOGLE_ORIGIN}${GOOGLE_TAG_PATHS.SCRIPT}?id=${encodeURIComponent(id)}`,
  prepared: (host) => {
    const layer = host.dataLayer ?? []
    host.dataLayer = layer
    const gtag: AnalyticsQueue = function gtag() {
      layer.push(arguments)
    }
    host.gtag = host.gtag ?? gtag
    host.gtag('js', new Date())
    host.gtag('config', id)
  },
})

const clarityTool = (id: string): AnalyticsTool => ({
  script: ANALYTICS_CLARITY_SCRIPT_ID,
  src: `${ANALYTICS_CLARITY_ORIGIN}${fillPath(CLARITY_PATHS.TAG, { id })}`,
  prepared: (host) => {
    host.clarity = host.clarity ?? queueOf()
  },
})

const hotjarTool = (id: string): AnalyticsTool => ({
  script: ANALYTICS_HOTJAR_SCRIPT_ID,
  src: `${ANALYTICS_HOTJAR_ORIGIN}${fillPath(HOTJAR_PATHS.SCRIPT, { id })}?sv=${ANALYTICS_HOTJAR_VERSION}`,
  prepared: (host) => {
    host.hj = host.hj ?? queueOf()
    host._hjSettings = { hjid: Number(id), hjsv: ANALYTICS_HOTJAR_VERSION }
  },
})

const toolAdded = ({ script: id, src, prepared }: AnalyticsTool, settled: () => void): void => {
  prepared(hostOf())
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.fetchPriority = ANALYTICS_SCRIPT_PRIORITY
  script.src = src
  script.addEventListener('load', settled, { once: true })
  script.addEventListener('error', settled, { once: true })
  document.head.appendChild(script)
}

const whenPageLoaded = (run: () => void): (() => void) => {
  let stop = (): void => window.removeEventListener('load', idle)
  const idle = (): void => {
    stop = whenIdle(run)
  }
  if (document.readyState === 'complete') idle()
  else window.addEventListener('load', idle, { once: true })
  return () => stop()
}

const recordingsMasked = (): void => {
  document.body.setAttribute(ANALYTICS_CLARITY_MASK, ANALYTICS_CLARITY_MASK_ON)
  document.body.setAttribute(ANALYTICS_HOTJAR_MASK, '')
}

const heldPath = (pathname: string): boolean =>
  ANALYTICS_HELD_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

export const analyticsHeld = (pathname: string, search: string): boolean => {
  const next = new URLSearchParams(search).get(DASHBOARD_SIGN_IN_NEXT_PARAM) ?? ''
  return heldPath(pathname) || heldPath(next.split(ANALYTICS_QUERY_MARK)[0] ?? '')
}

export const analyticsToolsOf = (ids: AnalyticsIds): AnalyticsTool[] => {
  const google = validId(ids.GOOGLE, ANALYTICS_GOOGLE_ID)
  const clarity = validId(ids.CLARITY, ANALYTICS_CLARITY_ID)
  const hotjar = validId(ids.HOTJAR, ANALYTICS_HOTJAR_ID)
  return [
    ...(google ? [googleTool(google)] : []),
    ...(clarity ? [clarityTool(clarity)] : []),
    ...(hotjar ? [hotjarTool(hotjar)] : []),
  ]
}

export const analyticsQueued = (tools: AnalyticsTool[], masked: boolean): (() => void) => {
  const waiting = tools.filter(({ script }) => !document.getElementById(script))
  let stopped = waiting.length === 0
  let stop = (): void => undefined

  const next = (): void => {
    const { pathname, search } = window.location
    const tool = stopped || analyticsHeld(pathname, search) ? undefined : waiting.shift()
    if (!tool) return
    toolAdded(tool, () => {
      if (!stopped) stop = whenIdle(next)
    })
  }

  if (!stopped) {
    if (masked) recordingsMasked()
    stop = whenPageLoaded(next)
  }

  return () => {
    stopped = true
    stop()
  }
}
