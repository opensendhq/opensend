export const LINK_PREFETCH_SELECTOR: string = 'a[data-discover]'

export const LINK_PREFETCH_NAV_SELECTOR: string = 'nav a[data-discover]'

export const LINK_PREFETCH_SKIP_SELECTOR: string = '[inert], [aria-hidden="true"], [download]'

export const LINK_PREFETCH_SELF_TARGET: string = '_self'

export const LINK_PREFETCH_HOVER_MS: number = 80

export const LINK_PREFETCH_FOCUS_MS: number = 120

export const LINK_PREFETCH_KEEP: number = 12

export const LINK_PREFETCH_SCAN_DELAY_MS: number = 1000

export const LINK_PREFETCH_GAP_MS: number = 200

export const LINK_PREFETCH_IDLE_OPTIONS: IdleRequestOptions = { timeout: 2000 }

export const LINK_PREFETCH_IDLE_FALLBACK_MS: number = 50

export const LINK_PREFETCH_VIEWPORT_CAP: number = 8

export const LINK_PREFETCH_SLOW_NETWORKS: ReadonlySet<string> = new Set(['slow-2g', '2g'])

export const LINK_PREFETCH_REDUCED_DATA_QUERY: string = '(prefers-reduced-data: reduce)'
