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
} from '@/constants/analytics'
import type { AnalyticsIds, AnalyticsQueue, AnalyticsWindow } from '@/types/interfaces/analytics'
import { CLARITY_PATHS, GOOGLE_TAG_PATHS, HOTJAR_PATHS } from '@repo/api/constants/vendor-paths'
import { DASHBOARD_SIGN_IN_NEXT_PARAM } from '@/constants/dashboard-gate'
import { fillPath } from '@repo/api/constants/paths'

const hostOf = (): AnalyticsWindow => window as unknown as AnalyticsWindow

const queueOf = (): AnalyticsQueue => {
  const queue: AnalyticsQueue = function queued() {
    queue.q = queue.q ?? []
    queue.q.push(arguments)
  }
  return queue
}

const scriptAdded = (id: string, src: string): void => {
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

const validId = (id: string, pattern: RegExp): string => {
  if (!id) return ''
  if (pattern.test(id)) return id
  console.warn(ANALYTICS_IGNORED_ID, id)
  return ''
}

const googleStarted = (host: AnalyticsWindow, id: string): void => {
  if (document.getElementById(ANALYTICS_GOOGLE_SCRIPT_ID)) return
  const layer = host.dataLayer ?? []
  host.dataLayer = layer
  const gtag: AnalyticsQueue = function gtag() {
    layer.push(arguments)
  }
  host.gtag = host.gtag ?? gtag
  host.gtag('js', new Date())
  host.gtag('config', id)
  scriptAdded(
    ANALYTICS_GOOGLE_SCRIPT_ID,
    `${ANALYTICS_GOOGLE_ORIGIN}${GOOGLE_TAG_PATHS.SCRIPT}?id=${encodeURIComponent(id)}`,
  )
}

const clarityStarted = (host: AnalyticsWindow, id: string): void => {
  if (document.getElementById(ANALYTICS_CLARITY_SCRIPT_ID)) return
  host.clarity = host.clarity ?? queueOf()
  scriptAdded(
    ANALYTICS_CLARITY_SCRIPT_ID,
    `${ANALYTICS_CLARITY_ORIGIN}${fillPath(CLARITY_PATHS.TAG, { id })}`,
  )
}

const hotjarStarted = (host: AnalyticsWindow, id: string): void => {
  if (document.getElementById(ANALYTICS_HOTJAR_SCRIPT_ID)) return
  host.hj = host.hj ?? queueOf()
  host._hjSettings = { hjid: Number(id), hjsv: ANALYTICS_HOTJAR_VERSION }
  scriptAdded(
    ANALYTICS_HOTJAR_SCRIPT_ID,
    `${ANALYTICS_HOTJAR_ORIGIN}${fillPath(HOTJAR_PATHS.SCRIPT, { id })}?sv=${ANALYTICS_HOTJAR_VERSION}`,
  )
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

export const analyticsStarted = (ids: AnalyticsIds, masked: boolean): boolean => {
  const google = validId(ids.GOOGLE, ANALYTICS_GOOGLE_ID)
  const clarity = validId(ids.CLARITY, ANALYTICS_CLARITY_ID)
  const hotjar = validId(ids.HOTJAR, ANALYTICS_HOTJAR_ID)
  if (!google && !clarity && !hotjar) return false

  if (masked) recordingsMasked()
  const host = hostOf()
  if (google) googleStarted(host, google)
  if (clarity) clarityStarted(host, clarity)
  if (hotjar) hotjarStarted(host, hotjar)
  return true
}
