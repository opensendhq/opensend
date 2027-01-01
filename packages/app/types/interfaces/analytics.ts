export interface AnalyticsIds {
  GOOGLE: string
  CLARITY: string
  HOTJAR: string
}

export interface AnalyticsQueue {
  (...args: unknown[]): void
  q?: unknown[]
}

export interface HotjarSettings {
  hjid: number
  hjsv: number
}

export interface AnalyticsWindow {
  dataLayer?: unknown[]
  gtag?: AnalyticsQueue
  clarity?: AnalyticsQueue
  hj?: AnalyticsQueue
  _hjSettings?: HotjarSettings
}

export interface AnalyticsTool {
  script: string
  src: string
  prepared: (host: AnalyticsWindow) => void
}
