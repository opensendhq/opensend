export interface AnalyticsIds {
  GOOGLE: string
  CLARITY: string
}

export interface AnalyticsQueue {
  (...args: unknown[]): void
  q?: unknown[]
}

export interface AnalyticsWindow {
  dataLayer?: unknown[]
  gtag?: AnalyticsQueue
  clarity?: AnalyticsQueue
}
