export interface SitePageDay {
  digest: string
  day: string | null
}

export interface SitePageDays {
  days: Record<string, SitePageDay>
  changed: string[]
}

export interface SiteChangedPages {
  origin: string
  paths: string[]
}
