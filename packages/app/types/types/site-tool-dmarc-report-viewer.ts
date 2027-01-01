import type {
  SiteToolDmarcExampleIds,
  SiteToolDmarcFilters,
} from '@/types/interfaces/site-tool-dmarc-report-viewer'

export type SiteToolDmarcFilter = SiteToolDmarcFilters[keyof SiteToolDmarcFilters]

export type SiteToolDmarcExampleId = SiteToolDmarcExampleIds[keyof SiteToolDmarcExampleIds]
